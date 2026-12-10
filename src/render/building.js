// Desenha o prédio em corte num canvas. Coordenadas lógicas em pixels de arte; a escala S é
// sempre inteira (regra da direção criativa). O desenho depende só do estado e da vista.
import { hourOf, phaseOfHour } from '../core/clock.js';
import { phaseBlend, roomShift } from './luz.js';
import { GROUND_H as GH, drawGround, drawPilares, drawPoco, drawSky, drawSkyLife, drawSkyline, drawStreetLife, drawTelhado, shader } from './cenario.js';
import { C } from './palette.js';
import { hashId, variantOf } from './variant.js';
import { stockCap, visualTier } from '../core/econ.js';
import { baseFloorOf, roomAt } from '../core/grid.js';
import { cabins, elevatorLoad } from '../core/elevator.js';
import { ROOM_H, ROOM_W, roomSprite } from './sprites.js';

export const FLOOR_H = 48; // sala 40 + laje 8
export const CORE_W = 24; // núcleo vertical (elevador)
export const SIDE = 8; // pilar lateral
export const CELL = 16; // um espaço da grade
const ROOF_H = 72; // caixa d'água, antena e céu acima do último andar
const GROUND_H = GH; // calçada e rua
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
function drawFloorFrame(ctx, L, y, gaps, sh, B, hour, floorNo) {
  const { x0 } = L;
  ctx.fillStyle = sh(C.concreto);
  ctx.fillRect(x0, y, SIDE, FLOOR_H);
  ctx.fillRect(x0 + L.bw - SIDE, y, SIDE, FLOOR_H);
  drawPilares(ctx, B, hour, x0, L.bw, y, floorNo, ROOM_H);
  // laje em balanço: sai 2 px dos pilares, com fita clara em cima e sombra embaixo
  fillExcept(ctx, sh(C.concreto), x0 - 2, y + ROOM_H, L.bw + 4, FLOOR_H - ROOM_H, gaps);
  fillExcept(ctx, sh('#e0d4bc'), x0 - 2, y + ROOM_H, L.bw + 4, 1, gaps);
  fillExcept(ctx, sh(C.concretoSombra), x0 - 2, y + FLOOR_H - 3, L.bw + 4, 3, gaps);
  ctx.fillStyle = sh(C.concretoSombra);
  ctx.fillRect(x0 + SIDE - 2, y, 2, ROOM_H);
  // brise-soleil: aba sobre cada sala
  const rx = x0 + SIDE + CORE_W, rw = L.cells * CELL;
  ctx.fillRect(rx, y, rw, 2);
  ctx.fillStyle = sh(C.terracota);
  for (let k = 0; k < rw; k += 4) ctx.fillRect(rx + k, y + 2, 2, 2 + ((k >> 2) % 5 === 0 ? 1 : 0));
}

function drawCore(ctx, L, y, B, hour) { drawPoco(ctx, B, hour, L.x0 + SIDE, y, CORE_W, ROOM_H); }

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

/** Variante de arte de cada sala do andar: só do id da própria sala (não muda quando aparece uma vizinha). */
function variantsOf(floor) {
  return new Map(floor.rooms.map((r) => [r.id, variantOf(r.id)]));
}

/** Desenha a sala com a transição de fase em horário próprio (cada sala vira numa hora um pouco diferente). */
function drawArt(ctx, B, hour, r, def, x, y, w, frame, variant) {
  const st = r.building ? 'obra' : 'pronta', fl = def.height ?? 1, lvl = Math.min(2, visualTier(B, r.level ?? 1)); // faixas 0..2 do atlas: níveis 1-3, 4-7, 8-10 (levels.reformaAt)
  const pb = phaseBlend(B, hour + roomShift(r.id), 0.2);
  const fr = frame + hashId(r.id) % 8; // cada sala anima fora de compasso
  const one = (phase) => roomSprite(def.art, st, phase, fr, def.cells, lvl, fl, variant);
  const yy = y; // salas altas: o chamador já passa o topo do andar de cima
  fitSprite(ctx, one(pb.a), x, yy, w);
  if (pb.t > 0.02 && pb.a !== pb.b) { ctx.globalAlpha = pb.t; fitSprite(ctx, one(pb.b), x, yy, w); ctx.globalAlpha = 1; }
}

/**
 * Desenha um quadro. `view` = { w, h, cam } em px lógicos; `t` = segundos de relógio real
 * (só para animação); o ciclo dia/noite vem de `state.time`.
 */
export function drawBuilding(ctx, B, state, view, t, jiggle = () => [0, 0]) {
  const hour = hourOf(B, state.time);
  const L = layout(B, state, view.w);
  const frame = Math.floor(t * 4); // ~4 quadros por segundo
  const top = view.h - L.contentH + view.cam; // y da tela onde começa o mundo
  const eload = elevatorLoad(B, state, phaseOfHour(B, hour));
  const groundY = top + L.contentH - GROUND_H;
  const sh = shader(B, hour);
  const skyB = phaseBlend(B, hour, 0.8);
  const skyHor = skyB.t > 0.5 ? skyB.b : skyB.a;

  drawSky(ctx, B, view, hour);
  drawSkyLife(ctx, B, view, hour, t, groundY - view.cam * 0.4);
  drawSkyline(ctx, B, view, hour, groundY, view.cam);
  drawGround(ctx, B, view, hour, groundY);
  drawTelhado(ctx, B, hour, t, L.x0, L.bw, top + ROOF_H);

  const coins = [], tall = [];
  // andares prontos, de baixo para cima (térreo = 1)
  for (let n = 1; n <= L.rows; n++) {
    const y = top + L.contentH - GROUND_H - n * FLOOR_H;
    if (y > view.h || y + FLOOR_H < 0) continue;
    const built = n <= state.floors.length;
    ctx.fillStyle = sh(C.concretoEscuro); // fundo da sala (visível por trás dos sprites)
    ctx.fillRect(L.x0 + SIDE, y, L.bw - SIDE * 2, ROOM_H);
    drawCore(ctx, L, y, B, hour);
    if (built && state.floors.length >= 2) drawShaftDoors(ctx, L, y, n, eload, frame);
    if (n === 1 && state.lobby) {
      const def = B.rooms.lobby;
      const sprite = roomSprite(def.art, state.lobby.building ? 'obra' : 'pronta', phaseOfHour(B, hour), frame, def.cells);
      const center = Math.floor((sprite.width - CORE_W) / 2);
      ctx.drawImage(sprite, center, 0, CORE_W, ROOM_H, L.x0 + SIDE, y, CORE_W, ROOM_H);
    }
    const gx = L.x0 + SIDE + CORE_W;
    if (!built) {
      // andar em obra: esqueleto do andar inteiro (12 espaços) se a arte existe, senão blocos de 4
      const [jx, jy] = jiggle('floor', 0);
      const ph = phaseBlend(B, hour, 0.2), pa = ph.t > 0.5 ? ph.b : ph.a;
      const whole = roomSprite('apto', 'obra', pa, frame, L.cells);
      if (whole.width === L.cells * CELL) ctx.drawImage(whole, gx + jx, y + jy);
      else for (let c = 0; c < L.cells; c += 4) fitSprite(ctx, roomSprite('apto', 'obra', pa, frame, 4), gx + c * CELL, y, 4 * CELL);
    } else {
      const floor = state.floors[n - 1], vs = variantsOf(floor);
      for (let c = 0; c < L.cells; c++) if (!roomAt(B, state, n, c)) drawEmptyCell(ctx, gx + c * CELL, y);
      for (const r of floor.rooms) {
        const def = B.rooms[r.type], h = def.height ?? 1;
        if (def.art === 'verde') { ctx.fillStyle = skyColor(B, hour); ctx.fillRect(gx + r.x * CELL, y, def.cells * CELL, ROOM_H); } // sem parede de fundo: o céu aparece
        const [jx, jy] = r.building ? jiggle('room', r.id) : [0, 0];
        if (h > 1 && n + h - 1 <= state.floors.length) tall.push({ r, def, n, v: vs.get(r.id), jx, jy }); // sala alta: desenhada uma vez, no andar de cima
        else drawArt(ctx, B, hour, r, def, gx + r.x * CELL + jx, y + jy, def.cells * CELL, frame, vs.get(r.id));
        if (coinVisible(B, r, n)) coins.push({ x: gx + (r.x + def.cells) * CELL - 10, y: y + 4, full: r.stock >= stockCap(B, r.type, n, r.level) * 0.95 });
      }
    }
    // salas altas que passam por este andar: o vão da laje fica aberto
    const gaps = [];
    for (let f = Math.max(1, n - 3); f < n && n <= state.floors.length; f++) {
      for (const r of state.floors[f - 1].rooms) {
        const def = B.rooms[r.type];
        if (f + (def.height ?? 1) - 1 < n) continue;
        const rx = gx + r.x * CELL, rw = def.cells * CELL;
        if (f + (def.height ?? 1) - 1 === n) { // andar de cima da sala: a arte inteira (altura 88) nasce aqui
          const t2 = tall.find((q) => q.r === r);
          if (t2) drawArt(ctx, B, hour, r, def, rx + t2.jx, y + t2.jy, rw, frame, t2.v);
        }
        ctx.fillStyle = sh(C.concretoEscuro);
        ctx.fillRect(rx, y + ROOM_H, rw, FLOOR_H - ROOM_H);
        gaps.push({ x: rx, w: rw });
      }
    }
    drawFloorFrame(ctx, L, y, gaps, sh, B, hour, n);
  }
  for (const c of coins) drawCoin(ctx, c.x, c.y - (c.full && frame % 2 ? 1 : 0));
  drawElevator(ctx, L, state, top + L.contentH, t);
  drawStreetLife(ctx, B, view, hour, t, groundY, L.x0, L.bw);
  return L;
}

const SKY_FILL = { dia: '#9fc9c4', entardecer: '#d98a5a', noite: '#1F2036' };
function skyColor(B, hour) { const p = phaseBlend(B, hour, 0.8); return p.t > 0.5 ? SKY_FILL[p.b] : SKY_FILL[p.a]; }

/** Limites da câmera (quanto se pode rolar para cima, em px lógicos). */
export const maxCam = (B, state, view) => Math.max(0, layout(B, state, view.w).contentH - view.h);
