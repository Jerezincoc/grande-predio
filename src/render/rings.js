// Anéis de progresso sobre as salas: obra (e fila de pedreiros) e ciclo de coleta, cada um com
// contagem regressiva em pixels. Tudo em pixels de arte; a escala inteira vem do canvas.
import { hourOf, phaseOfHour } from '../core/clock.js';
import { collection, roomIncome, roomLevelCost, stockCap } from '../core/econ.js';
import { residentBonus } from '../core/residents.js';
import { C } from './palette.js';
import { spaceRect } from './building.js';

// fonte 3×5 só do que o anel precisa (dígitos, ':' e as letras de FILA e CHEIO)
const G = {
  '0': '111101101101111', '1': '010110010010111', '2': '111001111100111', '3': '111001111001111', '4': '101101111001001',
  '5': '111100111001111', '6': '111100111101111', '7': '111001010010010', '8': '111101111101111', '9': '111101111001111',
  ':': '000010000010000', S: '011100010001110', M: '101111111101101', H: '101101111101101', F: '111100110100100',
  I: '111010010010111', N: '111101101101101', L: '100100100100111', A: '010101111101101', C: '011100100100011', E: '111100110100111', O: '111101101101111',
};

/** Largura em px do texto `s` (3 px por letra + 1 de espaço). */
export const textWidth = (s) => s.length * 4 - 1;

/** Texto pixelado com contorno escuro (legível sobre qualquer sala). */
export function drawText(ctx, s, x, y, color = C.creme) {
  const px = (ox, oy, col) => {
    ctx.fillStyle = col;
    let cx = x + ox;
    for (const ch of s) {
      const g = G[ch];
      if (g) for (let i = 0; i < 15; i++) if (g[i] === '1') ctx.fillRect(cx + (i % 3), y + oy + Math.floor(i / 3), 1, 1);
      cx += 4;
    }
  };
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1]]) px(dx, dy, C.tinta);
  px(0, 0, color);
}

/** Tempo curto para caber no anel: 12S, 2:05, 1H05. */
export function shortTime(sec) {
  const s = Math.max(0, Math.ceil(sec));
  if (s < 60) return `${s}S`;
  if (s < 3600) return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  return `${Math.floor(s / 3600)}H${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}`;
}

const ringCache = new Map();
/** Pontos do anel de raio r, em ordem horária a partir do topo, sem repetição. */
function ringPoints(r) {
  let pts = ringCache.get(r);
  if (pts) return pts;
  pts = [];
  const seen = new Set();
  for (let k = 0; k < 256; k++) {
    const a = (k / 256) * Math.PI * 2;
    for (const rr of [r, r - 1]) {
      const x = Math.round(rr * Math.sin(a)), y = -Math.round(rr * Math.cos(a));
      if (!seen.has(`${x},${y}`)) { seen.add(`${x},${y}`); pts.push([x, y]); }
    }
  }
  ringCache.set(r, pts);
  return pts;
}

/** Anel de raio r com centro (cx, cy): `f` de 0 a 1 preenchido em `color`. */
export function drawRing(ctx, cx, cy, r, f, color = C.ambar, back = true) {
  if (back) {
    ctx.fillStyle = 'rgba(43,32,36,.78)';
    for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + r)); ctx.fillRect(cx - w, cy + y, w * 2 + 1, 1); }
  }
  const pts = ringPoints(r);
  ctx.fillStyle = C.concretoEscuro;
  for (const [x, y] of pts) ctx.fillRect(cx + x, cy + y, 1, 1);
  const n = Math.ceil(Math.max(0, Math.min(1, f)) * pts.length);
  ctx.fillStyle = color;
  for (let i = 0; i < n; i++) ctx.fillRect(cx + pts[i][0], cy + pts[i][1], 1, 1);
}

/** Seta âmbar de "dá para melhorar". */
function drawUpArrow(ctx, x, y) {
  ctx.fillStyle = C.tinta;
  ctx.fillRect(x - 1, y + 2, 9, 7); ctx.fillRect(x + 1, y, 5, 3);
  ctx.fillStyle = C.ambar;
  ctx.fillRect(x + 3, y + 1, 1, 1); ctx.fillRect(x + 2, y + 2, 3, 1); ctx.fillRect(x + 1, y + 3, 5, 1); ctx.fillRect(x + 3, y + 4, 1, 4); ctx.fillRect(x + 2, y + 4, 3, 1);
}

function labelUnder(ctx, text, cx, cy, color) {
  drawText(ctx, text, Math.round(cx - textWidth(text) / 2), cy, color);
}

/** Anéis de obra, de fila e de coleta. `t` em segundos (0 = sem pulso). */
export function drawRings(ctx, B, state, view, t) {
  const phase = phaseOfHour(B, hourOf(B, state.time));
  const pulse = t === 0 || Math.floor(t * 3) % 2 === 0;
  const jobs = state.jobs;
  const bonus = residentBonus(B, state);
  const { auto } = collection(B, state);

  jobs.forEach((j, i) => {
    const waiting = i >= state.builders;
    const f = waiting ? 0 : 1 - j.remaining / j.total;
    let rect, cells;
    if (j.kind === 'elevator') {
      rect = spaceRect(B, state, view, 1, -1.5, 1.5); // o poço, no térreo
      cells = 1.5;
    } else if (j.kind === 'floor') {
      rect = spaceRect(B, state, view, j.floor, 0, B.cellsPerFloor);
      cells = B.cellsPerFloor;
    } else {
      const room = state.floors[j.floor - 1]?.rooms.find((r) => r.id === j.roomId);
      if (!room) return;
      cells = B.rooms[room.type].cells;
      rect = spaceRect(B, state, view, j.floor, room.x, cells);
    }
    if (rect.y > view.h || rect.y + rect.h < 0) return;
    const r = j.kind === 'floor' ? 10 : Math.min(9, Math.floor(cells * 8) - 1);
    const cx = Math.round(rect.x + rect.w / 2), cy = Math.round(rect.y + 15);
    drawRing(ctx, cx, cy, r, f, waiting ? C.concretoSombra : j.kind === 'upgrade' || j.kind === 'elevator' ? '#7fb3d5' : C.ambar);
    labelUnder(ctx, waiting ? 'FILA' : shortTime(j.remaining), cx, cy + r + 3, waiting ? C.concreto : C.creme);
  });

  state.floors.forEach((fl, i) => {
    const n = i + 1;
    for (const room of fl.rooms) {
      const def = B.rooms[room.type];
      if (room.building || def.income <= 0) continue;
      const rect = spaceRect(B, state, view, n, room.x, def.cells);
      if (rect.y > view.h || rect.y + rect.h < 0) continue;
      // nível no canto de baixo e seta quando dá para melhorar (toque na sala abre a ficha)
      if (room.level > 1) drawText(ctx, `N${room.level}`, rect.x + 2, rect.y + rect.h - 7, C.ambar);
      const up = roomLevelCost(B, n, room.type, room.level);
      if (up !== null && state.money >= up && pulse && !jobs.some((j) => j.kind === 'upgrade' && j.roomId === room.id)) drawUpArrow(ctx, rect.x + 3, rect.y + 3);
      if (auto.has(room.id)) continue;
      const cap = stockCap(B, room.type, n, room.level);
      const f = cap > 0 ? room.stock / cap : 0;
      const cx = rect.x + rect.w - 7, cy = rect.y + 8; // o anel envolve a moeda (veja drawCoin)
      const full = f >= 0.95;
      drawRing(ctx, cx, cy, 5, f, full && !pulse ? C.creme : C.ambar, false);
      if (def.cells >= 2) {
        const rate = roomIncome(B, room.type, n, phase, bonus, room.level);
        const text = full ? 'CHEIO' : rate > 0 ? shortTime((cap - room.stock) / rate) : '';
        if (text) labelUnder(ctx, text, cx, cy + 8, full ? C.ambar : C.creme);
      }
    }
  });
}
