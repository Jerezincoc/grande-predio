import { allRooms, roomAt } from './grid.js';

const REQUIRED = ['central', 'banca'];

/** Uma sala em obra já ocupa a grade e conta para a rota depois de entregue. */
function routeFits(B, rooms, used) {
  const missing = REQUIRED.filter((type) => !rooms.some((room) => room.type === type));
  const residents = rooms.reduce((n, room) => {
    const def = B.rooms[room.type];
    return n + (def.housing ? def.people : 0);
  }, 0);
  const needed = Math.max(0, ...missing.map((type) => B.rooms[type].unlock?.residents ?? 0)) - residents;
  // Kitinetes ocupam uma vaga e trazem um morador cada.
  const free = used.filter((cell) => !cell).length;
  if (free < missing.reduce((n, type) => n + B.rooms[type].cells, 0) + Math.max(0, needed)) return false;

  function fit(index, grid) {
    if (index === missing.length) return true;
    const width = B.rooms[missing[index]].cells;
    for (let x = 0; x + width <= grid.length; x++) {
      if (grid.slice(x, x + width).some(Boolean)) continue;
      if (fit(index + 1, grid.slice().fill(true, x, x + width))) return true;
    }
    return false;
  }
  return fit(0, used);
}

export function tutorialFeasible(B, state, extra = null) {
  const rooms = allRooms(state);
  const used = Array.from({ length: B.cellsPerFloor }, (_, x) => !!roomAt(B, state, 1, x));
  if (extra) {
    rooms.push(extra);
    used.fill(true, extra.x, extra.x + B.rooms[extra.type].cells);
  }
  return routeFits(B, rooms, used);
}

/** Prévia determinística. Salas altas ficam no lugar para preservar o encaixe nos pisos acima. */
export function tutorialRepack(B, state) {
  if (tutorialFeasible(B, state)) return null;
  const rooms = allRooms(state);
  const ground = state.floors[0].rooms.slice().sort((a, b) => a.x - b.x);
  const movable = [];
  const used = Array(B.cellsPerFloor).fill(false);
  for (const room of ground) {
    const def = B.rooms[room.type];
    if ((def.height ?? 1) === 1) movable.push(room);
    else used.fill(true, room.x, room.x + def.cells);
  }
  const deadEnds = new Set();
  function pack(index, grid) {
    // Espaço já insuficiente para as próximas missões não melhora ao recolocar salas.
    if (!routeFits(B, rooms, grid)) return null;
    if (index === movable.length) return [];
    const key = `${index}:${grid.map(Number).join('')}`;
    if (deadEnds.has(key)) return null;
    const room = movable[index];
    const width = B.rooms[room.type].cells;
    const starts = [room.x, ...grid.keys()].filter((x) => x + width <= grid.length);
    for (const x of new Set(starts)) {
      if (grid.slice(x, x + width).some(Boolean)) continue;
      const rest = pack(index + 1, grid.slice().fill(true, x, x + width));
      if (rest) return x === room.x ? rest : [{ id: room.id, type: room.type, from: room.x, to: x }, ...rest];
    }
    deadEnds.add(key);
    return null;
  }
  return pack(0, used);
}
