// Teclado no prédio: o canvas recebe foco; setas andam por andar e espaço, Enter abre a vaga ou a ficha
// (mesmo caminho do toque), Esc fecha e devolve o foco. Um texto vivo descreve o alvo para leitor de tela.
import { baseFloorOf, roomAt } from '../core/grid.js';
import { C } from '../render/palette.js';
import { maxCam, spaceRect } from '../render/building.js';

const cursor = { floor: 1, cell: 0, on: false };
export const keyCursor = () => (cursor.on ? cursor : null);

/** Descreve o que há sob o cursor (texto para leitor de tela). */
export function describeSpot(B, state, floor, cell) {
  if (cell < 0) return floor === 1 ? 'Térreo, acesso do Lobby e poço do elevador' : `Andar ${floor}, poço do elevador`;
  const room = roomAt(B, state, floor, cell);
  if (!room) return `Andar ${floor}, espaço ${cell + 1} de ${B.cellsPerFloor}: vazio. Enter escolhe a sala.`;
  const def = B.rooms[room.type];
  return `Andar ${baseFloorOf(state, room)}, ${def.label}, ${room.building ? 'em obra' : `nível ${room.level}, pronta`}. Enter abre a ficha.`;
}

/**
 * `open(floor, cell)` abre o que houver ali (como um toque). `close()` fecha a ficha.
 * `getCtx()` devolve { B, state, view }; `isOpen()` diz se a ficha está aberta.
 */
export function bindKeyboard(canvas, { getCtx, open, close, isOpen, status }) {
  canvas.tabIndex = 0;
  const say = () => { const { B, state } = getCtx(); status.textContent = describeSpot(B, state, cursor.floor, cursor.cell); };
  const follow = () => { // mantém o cursor à vista
    const { B, state, view } = getCtx();
    const r = spaceRect(B, state, view, cursor.floor, Math.max(0, cursor.cell), 1);
    if (r.y < 20) view.cam += 20 - r.y;
    else if (r.y + r.h > view.h - 20) view.cam -= r.y + r.h - (view.h - 20);
    view.cam = Math.min(Math.max(0, view.cam), maxCam(B, state, view));
  };
  canvas.addEventListener('focus', () => { cursor.on = true; say(); });
  canvas.addEventListener('blur', () => { cursor.on = false; });
  canvas.addEventListener('keydown', (e) => {
    const { B, state } = getCtx();
    const move = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] }[e.key];
    if (move) {
      e.preventDefault();
      cursor.cell = Math.min(B.cellsPerFloor - 1, Math.max(-1, cursor.cell + move[0]));
      cursor.floor = Math.min(state.floors.length, Math.max(1, cursor.floor + move[1]));
      follow(); say();
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      open(cursor.floor, cursor.cell);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !isOpen()) return;
    close();
    canvas.focus(); // a ficha devolve o foco à vaga
    say();
  });
}

/** Contorno tracejado do cursor de teclado (só com o canvas em foco). */
export function drawCursor(ctx, B, state, view, t) {
  if (!cursor.on) return;
  const room = cursor.cell >= 0 ? roomAt(B, state, cursor.floor, cursor.cell) : null;
  const r = room
    ? spaceRect(B, state, view, baseFloorOf(state, room), room.x, B.rooms[room.type].cells)
    : cursor.cell < 0 ? { ...spaceRect(B, state, view, cursor.floor, -1.5, 1.5) } : spaceRect(B, state, view, cursor.floor, cursor.cell, 1);
  ctx.fillStyle = Math.floor(t * 4) % 2 || t === 0 ? C.creme : C.ambar;
  for (let k = 0; k < r.w; k += 4) { ctx.fillRect(r.x + k, r.y, 2, 2); ctx.fillRect(r.x + k, r.y + r.h - 2, 2, 2); }
  for (let k = 0; k < r.h; k += 4) { ctx.fillRect(r.x, r.y + k, 2, 2); ctx.fillRect(r.x + r.w - 2, r.y + k, 2, 2); }
}
