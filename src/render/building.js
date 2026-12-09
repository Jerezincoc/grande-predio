// Desenha o prédio em corte num canvas. Coordenadas lógicas em pixels de arte; a escala S é
// sempre inteira (regra da direção criativa). O desenho depende só do estado e da vista.
import { hourOf, phaseOfHour } from '../core/clock.js';
import { C, mix } from './palette.js';
import { stockCap, visualTier } from '../core/econ.js';
import { baseFloorOf, roomAt } from '../core/grid.js';
import { cabins, elevatorLoad } from '../core/elevator.js';
import { ROOM_H, ROOM_W, roomSprite } from './sprites.js';

export const FLOOR_H = 48; // sala 40 + laje 8
export const CORE_W = 24; // núcleo vertical (elevador)
export const SIDE = 8; // pilar lateral
export const CELL = 16; // um espaço da grade
const ROOF_H = 72; // caixa d'água, antena e céu acima do último andar
const GROUND_H = 24; // calçada e rua
const COBOGO_H = 8;
const COIN_MIN = 8; // a moeda aparece com $ 8 guardados, sem esperar 15% do teto

/** Geometria do prédio para o estado atual. */
export function layout(B, state, viewW) {
  const cells = B.cellsPerFloor;
  const pending = state.jobs.some((j) => j.kind === 'floor') ? 1 : 0;
  const rows = state.floors.length + pending;
  const bw = SIDE * 2 + CORE_W + cells * CELL;
  return {
    cells, rows, pending, bw,
    x0: Math.floor((viewW - bw) / 2),
    contentH: ROOF_H + COBOGO_H + rows * FLOOR_H + GROUND_H,
  };
}

/** Converte um ponto da tela (px lógicos) em { floor, cell, room } do prédio, ou null. */
export function hitTest(B, state, view, lx, ly) {
  const L = layout(B, state, view.w);
  const wy = ly - (view.h - L.contentH) - view.cam;
  const fromBottom = Math.floor((L.contentH - GROUND_H - wy) / FLOOR_H) + 1;
  if (fromBottom < 1 || fromBottom > state.floors.length) return null;
  const cell = Math.floor((lx - (L.x0 + SIDE + CORE_W)) / CELL);
  if (lx >= L.x0 + SIDE && lx < L.x0 + SIDE + CORE_W) return { floor: fromBottom, cell: -1, room: null, core: true }; // poço do elevador
  if (cell < 0 || cell >= L.cells) return null;
  const inRoom = L.contentH - GROUND_H - wy - (fromBottom - 1) * FLOOR_H > 8; // acima da laje
  if (!inRoom) return null;
  const room = roomAt(B, state, fromBottom, cell) ?? null;
  return { floor: room ? baseFloorOf(state, room) : fromBottom, cell, room }; // sala alta: sempre o andar de baixo
}

/** Retângulo (px lógicos da tela) de `cells` espaços a partir de `cell` no andar `floor`, ou null. */
export function spaceRect(B, state, view, floor, cell, cells = 1) {
  const L = layout(B, state, view.w);
  const top = view.h - L.contentH + view.cam;
  return { x: L.x0 + SIDE + CORE_W + cell * CELL, y: top + L.contentH - GROUND_H - floor * FLOOR_H, w: cells * CELL, h: ROOM_H };
}

function sky(ctx, view, phase, hour, t) {
  // transição suave perto das viradas de fase
  const next = { dia: 'entardecer', entardecer: 'noite', noite: 'dia' };
  const edge = { dia: 17, entardecer: 19, noite: 6 }[phase];
  const dist = (edge - hour + 24) % 24; // horas até a próxima fase
  const blend = dist < 0.5 ? 1 - dist / 0.5 : 0;
  ctx.fillStyle = mix(C.ceu[phase], C.ceu[next[phase]], blend * 0.5);
  ctx.fillRect(-8, -8, view.w + 16, view.h + 16); // sobra de 8 px: a tremida de tela não mostra borda
  if (phase === 'noite') {
    ctx.fillStyle = C.creme;
    for (let i = 0; i < 40; i++) {
      const x = (i * 7919 + 13) % view.w, y = (i * i * 31 + i * 17) % Math.max(1, view.h - GROUND_H);
      if ((i + Math.floor(t * 0.8)) % 7) ctx.fillRect(x, y, 1, 1);
    }
  }
}

/** Preenche o retângulo, pulando os trechos horizontais de `gaps` ([{ x, w }]). */
function fillExcept(ctx, color, x, y, w, h, gaps) {
  ctx.fillStyle = color;
  let cx = x;
  for (const g of [...gaps].sort((a, b) => a.x - b.x)) {
    if (g.x > cx) ctx.fillRect(cx, y, g.x - cx, h);
    cx = Math.max(cx, g.x + g.w);
  }
  if (cx < x + w) ctx.fillRect(cx, y, x + w - cx, h);
}

/** `gaps`: trechos em que uma sala alta atravessa a laje (a laje não é desenhada ali). */
function drawFloorFrame(ctx, L, y, gaps) {
  const { x0 } = L;
  // pilares laterais e laje
  ctx.fillStyle = C.concreto;
  ctx.fillRect(x0, y, SIDE, FLOOR_H);
  ctx.fillRect(x0 + L.bw - SIDE, y, SIDE, FLOOR_H);
  fillExcept(ctx, C.concreto, x0, y + ROOM_H, L.bw, FLOOR_H - ROOM_H, gaps);
  fillExcept(ctx, C.concretoSombra, x0, y + FLOOR_H - 3, L.bw, 3, gaps);
  ctx.fillStyle = C.concretoSombra;
  ctx.fillRect(x0 + SIDE - 2, y, 2, ROOM_H);
  // brise-soleil: aba sobre cada sala
  const rx = x0 + SIDE + CORE_W, rw = L.cells * CELL;
  ctx.fillStyle = C.concretoSombra;
  ctx.fillRect(rx, y, rw, 2);
  ctx.fillStyle = C.terracota;
  for (let k = 0; k < rw; k += 4) ctx.fillRect(rx + k, y + 2, 2, 2);
}

function drawCore(ctx, L, y) {
  const cx = L.x0 + SIDE;
  ctx.fillStyle = C.poco;
  ctx.fillRect(cx, y, CORE_W, ROOM_H);
  ctx.fillStyle = C.concretoEscuro;
  ctx.fillRect(cx + 2, y + 2, CORE_W - 4, ROOM_H - 2);
}

/** Porta do elevador em cada andar de cima e fila de gente esperando quando a demanda passa da capacidade. */
function drawShaftDoors(ctx, L, y, n, load, frame) {
  const cx = L.x0 + SIDE;
  ctx.fillStyle = C.concretoSombra;
  ctx.fillRect(cx + 4, y + 16, 16, 24); // porta fechada
  ctx.fillStyle = C.concreto;
  ctx.fillRect(cx + 11, y + 16, 2, 24);
  // lâmpada do andar: verde folgado, âmbar apertado, vermelho em gargalo
  ctx.fillStyle = load.load > 1 ? C.terracota : load.load > 0.75 ? C.ambar : '#9be09b';
  ctx.fillRect(cx + 11, y + 12, 2, 2);
  const q = load.load > 1 ? Math.min(4, Math.round((load.perFloor[n - 1] ?? 0) * (1 - 1 / load.load) * 2)) : 0;
  for (let k = 0; k < q; k++) { // gente esperando, de tamanho pequeno
    const px = cx + 3 + k * 5, bob = (frame + k) % 4 === 0 ? 1 : 0;
    ctx.fillStyle = C.tinta; ctx.fillRect(px, y + 31 - bob, 3, 7);
    ctx.fillStyle = k % 2 ? C.terracota : C.creme; ctx.fillRect(px, y + 31 - bob, 3, 3);
  }
}

/** Elevador: a cabine só existe depois da primeira entrega; antes, o poço fica vazio. */
function drawElevator(ctx, L, state, contentH, t) {
  const n = state.floors.length;
  if (n < 2 || cabins(state) < 1) return;
  const span = n - 1;
  const tri = (t / 4) % (2 * span);
  const pos = tri < span ? tri : 2 * span - tri; // andar (0 = térreo), contínuo
  const y = contentH - GROUND_H - (pos + 1) * FLOOR_H + 14;
  const cx = L.x0 + SIDE + 6;
  ctx.fillStyle = C.terracota;
  ctx.fillRect(cx, y, 12, 24);
  ctx.fillStyle = C.concretoSombra;
  ctx.fillRect(cx, y, 12, 2);
  ctx.fillStyle = C.creme;
  ctx.fillRect(cx + 2, y + 4, 8, 12);
}

/**
 * Encaixa o sprite 64×40 numa sala de largura `w` px. PLACEHOLDER até a P4 desenhar uma arte por
 * tamanho: mais estreita corta o centro; mais larga repete o sprite espelhado.
 */
export function fitSprite(ctx, img, x, y, w) {
  if (img.width === w) { ctx.drawImage(img, x, y); return; } // arte exportada com o tamanho exato da sala
  if (w <= ROOM_W) {
    const sx = Math.floor((ROOM_W - w) / 2);
    ctx.drawImage(img, sx, 0, w, ROOM_H, x, y, w, ROOM_H);
    return;
  }
  for (let off = 0, k = 0; off < w; off += ROOM_W, k++) {
    const cw = Math.min(ROOM_W, w - off);
    if (k % 2 === 0) ctx.drawImage(img, 0, 0, cw, ROOM_H, x + off, y, cw, ROOM_H);
    else {
      ctx.save();
      ctx.translate(x + off + cw, y);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, cw, ROOM_H, 0, 0, cw, ROOM_H);
      ctx.restore();
    }
  }
}

/** A moeda de coleta só existe com renda guardada; desenho e toque usam esta mesma condição. */
export const coinVisible = (B, room, floor) =>
  !room.building && B.rooms[room.type].income > 0 && room.stock >= Math.min(stockCap(B, room.type, floor, room.level) * 0.15, COIN_MIN);

/** Retângulo da moeda (px lógicos da tela), com 3 px de folga para o dedo. */
export function coinRect(B, state, view, floor, room) {
  const r = spaceRect(B, state, view, floor, room.x, B.rooms[room.type].cells);
  return { x: r.x + r.w - 10 - 3, y: r.y + 5 - 3, w: 13, h: 13 };
}

/** Moeda âmbar sobre a sala: há renda para coletar (toque na sala). */
function drawCoin(ctx, x, y) {
  ctx.fillStyle = C.tinta;
  ctx.fillRect(x, y + 1, 7, 5);
  ctx.fillRect(x + 1, y, 5, 7);
  ctx.fillStyle = C.ambar;
  ctx.fillRect(x + 1, y + 1, 5, 5);
  ctx.fillStyle = C.tinta;
  ctx.fillRect(x + 3, y + 2, 1, 3);
}

function drawEmptyCell(ctx, rx, y) {
  ctx.fillStyle = C.vazio;
  ctx.fillRect(rx, y, CELL, ROOM_H);
  ctx.fillStyle = C.vazioClaro;
  for (let j = 0; j < ROOM_H; j += 4) for (let i = (j / 4) % 2 ? 2 : 0; i < CELL; i += 4) ctx.fillRect(rx + i, y + j, 1, 1);
  ctx.fillRect(rx, y, 1, ROOM_H); // divisória do espaço
  // "+" âmbar: ação principal
  ctx.fillStyle = C.ambar;
  const cx = rx + CELL / 2, cy = y + ROOM_H / 2;
  ctx.fillRect(cx - 2, cy, 5, 1);
  ctx.fillRect(cx, cy - 2, 1, 5);
}

function drawRoof(ctx, L, top) {
  const { x0, bw } = L;
  // parapeito de cobogó
  const y = top + ROOF_H;
  ctx.fillStyle = C.terracota;
  ctx.fillRect(x0, y, bw, COBOGO_H);
  ctx.fillStyle = C.concretoSombra;
  for (let i = 2; i < bw - 2; i += 4) for (let j = 1; j < COBOGO_H - 1; j += 3) ctx.fillRect(x0 + i, y + j, 2, 2);
  ctx.fillStyle = C.concreto;
  ctx.fillRect(x0 - 2, y - 2, bw + 4, 2);
  // caixa d'água e antena
  const wx = x0 + bw - 56;
  ctx.fillStyle = C.concretoSombra;
  ctx.fillRect(wx, y - 28, 28, 26);
  ctx.fillStyle = C.concreto;
  ctx.fillRect(wx, y - 30, 28, 4);
  ctx.fillRect(wx + 2, y - 28, 6, 26);
  ctx.fillStyle = C.concretoEscuro;
  ctx.fillRect(wx + 4, y - 2, 4, 2);
  ctx.fillRect(wx + 20, y - 2, 4, 2);
  const ax = x0 + 24;
  ctx.fillStyle = C.concretoEscuro;
  ctx.fillRect(ax, y - 36, 1, 34);
  ctx.fillRect(ax - 5, y - 30, 11, 1);
  ctx.fillRect(ax - 3, y - 24, 7, 1);
  ctx.fillStyle = C.ambar; // luz de aviso
  ctx.fillRect(ax, y - 37, 1, 1);
}

/**
 * Desenha um quadro. `view` = { w, h, cam } em px lógicos; `t` = segundos de relógio real
 * (só para animação); o ciclo dia/noite vem de `state.time`.
 */
export function drawBuilding(ctx, B, state, view, t, jiggle = () => [0, 0]) {
  const hour = hourOf(B, state.time);
  const phase = phaseOfHour(B, hour);
  const L = layout(B, state, view.w);
  const frame = Math.floor(t * 4); // ~4 quadros por segundo
  const top = view.h - L.contentH + view.cam; // y da tela onde começa o mundo
  sky(ctx, view, phase, hour, t);
  const eload = elevatorLoad(B, state, phase);

  // rua e calçada
  const groundY = top + L.contentH - GROUND_H;
  ctx.fillStyle = C.rua[phase];
  ctx.fillRect(-8, groundY, view.w + 16, view.h - groundY + GROUND_H + 8);
  ctx.fillStyle = C.concretoSombra;
  ctx.fillRect(-8, groundY, view.w + 16, 3);

  drawRoof(ctx, L, top);

  // andares prontos, de baixo para cima (térreo = 1)
  for (let n = 1; n <= L.rows; n++) {
    const y = top + L.contentH - GROUND_H - n * FLOOR_H;
    if (y > view.h || y + FLOOR_H < 0) continue;
    const built = n <= state.floors.length;
    // fundo da sala (visível por trás dos sprites)
    ctx.fillStyle = C.concretoEscuro;
    ctx.fillRect(L.x0 + SIDE, y, L.bw - SIDE * 2, ROOM_H);
    drawCore(ctx, L, y);
    if (built && state.floors.length >= 2) drawShaftDoors(ctx, L, y, n, eload, frame);
    const gx = L.x0 + SIDE + CORE_W;
    if (!built) {
      // andar em obra: esqueleto do andar inteiro (12 espaços) se a arte existe, senão blocos de 4
      const [jx, jy] = jiggle('floor', 0);
      const whole = roomSprite('apto', 'obra', phase, frame, L.cells);
      if (whole.width === L.cells * CELL) ctx.drawImage(whole, gx + jx, y + jy);
      else for (let c = 0; c < L.cells; c += 4) fitSprite(ctx, roomSprite('apto', 'obra', phase, frame, 4), gx + c * CELL, y, 4 * CELL);
    } else {
      const floor = state.floors[n - 1];
      for (let c = 0; c < L.cells; c++) if (!roomAt(B, state, n, c)) drawEmptyCell(ctx, gx + c * CELL, y);
      for (const r of floor.rooms) {
        const def = B.rooms[r.type];
        if (def.art === 'verde') { ctx.fillStyle = C.ceu[phase]; ctx.fillRect(gx + r.x * CELL, y, def.cells * CELL, ROOM_H); } // sem parede de fundo: o céu aparece
        const [jx, jy] = r.building ? jiggle('room', r.id) : [0, 0];
        fitSprite(ctx, roomSprite(def.art, r.building ? 'obra' : 'pronta', phase, frame, def.cells, visualTier(B, r.level), def.height ?? 1), gx + r.x * CELL + jx, y + jy, def.cells * CELL);
        if (coinVisible(B, r, n)) {
          const full = r.stock >= stockCap(B, r.type, n, r.level) * 0.95;
          drawCoin(ctx, gx + (r.x + def.cells) * CELL - 10, y + 5 - (full && frame % 2 ? 1 : 0));
        }
      }
    }
    // salas altas vindas de andares de baixo: parte de cima e vão da laje
    const gaps = [];
    for (let f = Math.max(1, n - 3); f < n && n <= state.floors.length; f++) {
      for (const r of state.floors[f - 1].rooms) {
        const def = B.rooms[r.type];
        if (f + (def.height ?? 1) - 1 < n) continue;
        const rx = gx + r.x * CELL, rw = def.cells * CELL;
        // PLACEHOLDER: a parte de cima repete o sprite da sala (a P4 desenha a sala alta inteira)
        fitSprite(ctx, roomSprite(def.art, r.building ? 'obra' : 'pronta', phase, frame + 2), rx, y, rw);
        ctx.fillStyle = C.concretoEscuro;
        ctx.fillRect(rx, y + ROOM_H, rw, FLOOR_H - ROOM_H);
        gaps.push({ x: rx, w: rw });
      }
    }
    drawFloorFrame(ctx, L, y, gaps);
  }
  drawElevator(ctx, L, state, top + L.contentH, t);
  return L;
}

/** Limites da câmera (quanto se pode rolar para cima, em px lógicos). */
export const maxCam = (B, state, view) => Math.max(0, layout(B, state, view.w).contentH - view.h);
