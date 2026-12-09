// Feedback visual ("juice"): moedas e números que sobem, tremida de obra, poeira, confete, bumbo de
// tela ao concluir, e a virada do dia (onda de cor, luzes acendendo, passarinhos).
// Tudo desenhado em pixels inteiros por cima do prédio; o estado do jogo não é tocado.
import { collection, roomIncome } from '../core/econ.js';
import { fmtMoney } from '../core/format.js';
import { on } from '../events.js';
import { CELL, CORE_W, FLOOR_H, SIDE, layout } from '../render/building.js';
import { C } from '../render/palette.js';
import { ROOM_H } from '../render/sprites.js';
import { drawGlyphs, glyphWidth } from './glyphs.js';

const GROUND_H = 24;
const WASH = { dia: '#ffe9b0', entardecer: '#ff8f4a', noite: '#16225e' };
const CONFETTI = [C.ambar, C.terracota, C.creme, C.azulejo, C.planta];
const rand = (a, b) => a + Math.random() * (b - a);

export const fx = {
  parts: [], later: [], shakeUntil: 0, shakeDur: 1, shakeAmp: 0, wash: null, cursor: 0,
  get: null, // () => ({ B, state, view }): injetado pelo main
  quality: () => {
    if (fx.off) return 0;
    if (fx.reduced) return 1; // sem tremida nem partículas: só números e brilhos curtos
    return fx.lite?.() ? 2 : 3;
  },
  off: false, reduced: false, lite: null,
};

const now = () => performance.now() / 1000;
const MAX = () => (fx.quality() >= 3 ? 160 : 50);
function add(p) { if (fx.parts.length < MAX()) fx.parts.push({ t: 0, ...p }); }

/** Caixa de uma sala no espaço do prédio: x a partir da borda esquerda, fy = altura do piso acima do chão. */
export function roomBox(B, floor, room) {
  const def = B.rooms[room.type];
  return { x: SIDE + CORE_W + room.x * CELL, fy: (floor - 1) * FLOOR_H + 8, w: def.cells * CELL, h: ROOM_H };
}

const builtRooms = (B, state) => state.floors.flatMap((f, i) => f.rooms.filter((r) => !r.building).map((r) => ({ r, floor: i + 1 })));

// ---------- disparadores
function coinPop(phase) {
  const { B, state } = fx.get();
  const auto = collection(B, state).auto; // só quem paga direto no caixa (Central) faz chover moeda
  const list = builtRooms(B, state).filter(({ r }) => auto.has(r.id));
  if (!list.length || fx.quality() < 1) return;
  const n = Math.min(list.length, fx.quality() >= 3 ? 3 : 1);
  for (let k = 0; k < n; k++) {
    const { r, floor } = list[fx.cursor++ % list.length]; // passa por todas as salas, uma de cada vez
    const b = roomBox(B, floor, r);
    const x = b.x + rand(6, b.w - 6), fy = b.fy + rand(10, 26);
    if (phase === 'noite') { // luzinha: o que rende de noite é a janela acesa
      add({ kind: 'spark', x, fy, life: 0.7, col: C.ambar });
      continue;
    }
    const amount = roomIncome(B, r.type, floor, phase, 1, r.level) * 1.8;
    add({ kind: 'coin', x, fy, vy: 22, life: 1.0 });
    add({ kind: 'num', x: x + 3, fy: fy + 6, vy: 14, life: 1.3, text: '+' + (amount < 10 ? amount.toFixed(1).replace('.', ',') : fmtMoney(amount).replace(' mil', 'm').replace(' mi', 'm')) });
  }
}

function burst(box, n, spread = 1) {
  if (fx.quality() < 2) return;
  for (let i = 0; i < n; i++) {
    add({ kind: 'conf', x: box.x + box.w / 2 + rand(-6, 6), fy: box.fy + box.h / 2, vx: rand(-40, 40) * spread, vy: rand(30, 80), life: rand(0.7, 1.2), col: CONFETTI[i % CONFETTI.length] });
  }
}

function shake(amp, secs) {
  if (fx.quality() < 3) return;
  fx.shakeAmp = amp; fx.shakeDur = secs; fx.shakeUntil = now() + secs;
}

function doneRoom(floor, id) {
  const { B, state } = fx.get();
  const room = state.floors[floor - 1]?.rooms.find((r) => r.id === id);
  if (!room) return;
  const b = roomBox(B, floor, room);
  burst(b, 18);
  for (let i = 0; i < 8; i++) add({ kind: 'dust', x: b.x + rand(0, b.w), fy: b.fy + rand(0, 6), vx: rand(-8, 8), vy: rand(8, 18), life: 0.7 });
  shake(2, 0.3);
}

function phaseChange(phase) {
  if (fx.quality() < 1) return;
  fx.wash = { color: WASH[phase], t0: now(), dur: 1.6 };
  const { B, state } = fx.get();
  if (phase === 'noite') { // as janelas acendem de baixo para cima
    state.floors.forEach((f, i) => f.rooms.forEach((r) => {
      if (r.building) return;
      const b = roomBox(B, i + 1, r);
      for (let k = 0; k < 3; k++) fx.later.push({ at: now() + i * 0.14 + k * 0.05, fn: () => add({ kind: 'spark', x: b.x + rand(4, b.w - 4), fy: b.fy + rand(8, b.h - 8), life: 0.6, col: C.ambar }) });
    }));
  } else if (phase === 'dia' && fx.quality() >= 2) {
    for (let k = 0; k < 3; k++) fx.later.push({ at: now() + k * 0.5, fn: () => add({ kind: 'bird', sy: rand(0.08, 0.3), x: -6, vx: rand(26, 40), life: 9 }) });
  }
}

export function wireFx(getCtx) {
  fx.get = getCtx;
  fx.reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  fx.off = new URLSearchParams(location.search).get('fx') === 'off';
  const bump = (cls) => {
    const el = document.getElementById('money');
    if (!el || fx.reduced) return;
    el.classList.remove('bump', 'spend'); void el.offsetWidth; el.classList.add(cls);
  };
  on('coins', ({ phase }) => { coinPop(phase); if (phase !== 'noite') bump('bump'); });
  on('buildStart', () => bump('spend'));
  on('roomDone', ({ floor, id }) => doneRoom(floor, id));
  on('floorDone', ({ floor }) => {
    shake(3, 0.45);
    const { B, state, view } = fx.get();
    const w = layout(B, state, view.w);
    burst({ x: 0, fy: (floor - 1) * FLOOR_H, w: w.bw, h: FLOOR_H }, 28, 1.6);
  });
  on('phase', ({ phase }) => phaseChange(phase));
  on('levelUp', ({ floor, id }) => doneRoom(floor, id)); // sala melhorada: mesmo estouro de confete da obra pronta
  on('collect', ({ floor, id }) => { // coleta manual: três moedinhas saltam da sala
    const { B, state } = fx.get();
    const room = state.floors[floor - 1]?.rooms.find((r) => r.id === id);
    if (!room || fx.quality() < 1) return;
    const b = roomBox(B, floor, room);
    for (let i = 0; i < 3; i++) add({ kind: 'coin', x: b.x + b.w - 14 + i * 3, fy: b.fy + 30, vy: 28 + i * 8, life: 0.8 });
  });
  on('workTick', () => {
    const { B, state } = fx.get();
    if (fx.quality() < 2) return;
    // poeira nas salas que estão sendo construídas agora
    for (const j of state.jobs.slice(0, state.builders)) {
      if (j.kind === 'room' || j.kind === 'upgrade') {
        const room = state.floors[j.floor - 1]?.rooms.find((r) => r.id === j.roomId);
        if (!room) continue;
        const b = roomBox(B, j.floor, room);
        add({ kind: 'dust', x: b.x + rand(0, b.w), fy: b.fy + rand(0, 4), vx: rand(-6, 6), vy: rand(6, 14), life: 0.6 });
      } else {
        const w = layout(B, state, fx.get().view.w);
        add({ kind: 'dust', x: SIDE + CORE_W + rand(0, w.cells * CELL), fy: state.floors.length * FLOOR_H + rand(0, 6), vx: rand(-6, 6), vy: rand(6, 14), life: 0.6 });
      }
    }
  });
}

// ---------- animação
/** Deslocamento da câmera pela tremida (px inteiros, decai até zero). */
export function camShake() {
  const left = fx.shakeUntil - now();
  if (left <= 0) return [0, 0];
  const a = Math.round(fx.shakeAmp * (left / fx.shakeDur));
  const h = Math.floor(now() * 40);
  return [(h & 1 ? 1 : -1) * a, (h & 2 ? 1 : -1) * Math.floor(a / 2)];
}

/** Salas e andares em obra tremem 1 px, só enquanto há pedreiro trabalhando. */
export function jiggle(state, kind, id, t) {
  if (fx.quality() < 3) return [0, 0];
  const idx = state.jobs.findIndex((j) => (kind === 'floor' ? j.kind === 'floor' : j.roomId === id));
  if (idx < 0 || idx >= state.builders) return [0, 0];
  const h = (Math.floor(t * 9) * 2654435761 + (id | 0) * 40503) >>> 0;
  return [(h % 3) - 1, ((h >> 3) % 3) - 1 > 0 ? 1 : 0];
}

export function update(dt) {
  const t = now();
  for (let i = fx.later.length - 1; i >= 0; i--) if (fx.later[i].at <= t) fx.later.splice(i, 1)[0].fn();
  for (const p of fx.parts) {
    p.t += dt;
    if (p.kind === 'conf') { p.vy -= 160 * dt; p.x += p.vx * dt; p.fy += p.vy * dt; }
    else if (p.kind === 'dust') { p.x += p.vx * dt; p.fy += p.vy * dt; p.vy *= 0.96; }
    else if (p.kind === 'coin' || p.kind === 'num') { p.fy += p.vy * dt; p.vy *= 0.97; }
    else if (p.kind === 'bird') p.x += p.vx * dt;
  }
  fx.parts = fx.parts.filter((p) => p.t < p.life);
  if (fx.wash && t - fx.wash.t0 > fx.wash.dur) fx.wash = null;
}

/** Desenha as partículas e a onda de cor por cima do prédio (mesma câmera do desenho). */
export function drawFx(ctx, B, state, view) {
  const L = layout(B, state, view.w);
  const groundY = view.h + view.cam - GROUND_H; // y da tela do chão
  for (const p of fx.parts) {
    const k = p.t / p.life;
    const blink = k > 0.7 && Math.floor(p.t * 20) % 2; // desaparece piscando, estilo pixel
    if (p.kind === 'bird') {
      if (Math.floor(p.t * 6) % 2) { ctx.fillStyle = C.tinta; const y = Math.round(view.h * p.sy), x = Math.round(p.x); ctx.fillRect(x, y, 1, 1); ctx.fillRect(x + 1, y + 1, 1, 1); ctx.fillRect(x + 2, y, 1, 1); }
      else { ctx.fillStyle = C.tinta; const y = Math.round(view.h * p.sy), x = Math.round(p.x); ctx.fillRect(x, y + 1, 1, 1); ctx.fillRect(x + 1, y, 1, 1); ctx.fillRect(x + 2, y + 1, 1, 1); }
      continue;
    }
    const x = Math.round(L.x0 + p.x), y = Math.round(groundY - p.fy);
    if (y < -10 || y > view.h + 10 || blink) continue;
    if (p.kind === 'coin') {
      const w = Math.floor(p.t * 10) % 2 ? 3 : 1; // gira
      const cx = x + (w === 3 ? 0 : 1);
      ctx.fillStyle = C.tinta; ctx.fillRect(cx - 1, y - 1, w + 2, 5);
      ctx.fillStyle = C.ambar; ctx.fillRect(cx, y, w, 3);
      ctx.fillStyle = C.creme; ctx.fillRect(cx, y, 1, 1);
    } else if (p.kind === 'num') {
      drawGlyphs(ctx, p.text, x - Math.floor(glyphWidth(p.text) / 2), y - 2, C.ambar, C.tinta);
    } else if (p.kind === 'spark') {
      const s = Math.floor(p.t * 8) % 2;
      ctx.fillStyle = p.col; ctx.fillRect(x, y, 1, 1);
      if (s) { ctx.fillRect(x - 1, y, 3, 1); ctx.fillRect(x, y - 1, 1, 3); }
    } else if (p.kind === 'dust') {
      ctx.fillStyle = k < 0.5 ? C.concreto : C.concretoSombra; ctx.fillRect(x, y, 2, 2);
    } else if (p.kind === 'conf') {
      ctx.fillStyle = p.col; ctx.fillRect(x, y, 2, 2);
    }
  }
  if (fx.wash) { // onda de cor em 5 degraus (cara de pixel, sem gradiente liso)
    const p = (now() - fx.wash.t0) / fx.wash.dur;
    const a = Math.round((p < 0.15 ? p / 0.15 : 1 - (p - 0.15) / 0.85) * 5) / 5 * 0.32;
    if (a > 0) { ctx.globalAlpha = a; ctx.fillStyle = fx.wash.color; ctx.fillRect(-8, -8, view.w + 16, view.h + 16); ctx.globalAlpha = 1; }
  }
}
