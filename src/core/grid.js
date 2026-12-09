// Grade do prédio: cada andar tem `cellsPerFloor` espaços lado a lado. Uma sala ocupa `cells`
// espaços de largura e `height` andares de altura (padrão 1), guardada no andar de baixo.

/** Piso `n`: andar acima do solo (1, 2, ...) ou subsolo (-1 = B1, -2 = B2, ...). undefined se não existe. */
export const levelOf = (state, n) => (n > 0 ? state.floors[n - 1] : state.basements?.[-n - 1]);

/** Todas as salas do prédio (andares e subsolos), sem o número do piso. */
export const allRooms = (state) => [...state.floors, ...(state.basements ?? [])].flatMap((f) => f.rooms);

/** Salas com o piso em que estão: [{ room, level }], andares primeiro, depois B1, B2... */
export const roomsWithLevel = (state) => [
  ...state.floors.flatMap((f, i) => f.rooms.map((room) => ({ room, level: i + 1 }))),
  ...(state.basements ?? []).flatMap((f, i) => f.rooms.map((room) => ({ room, level: -(i + 1) }))),
];

const heightOf = (B, r) => B.rooms[r.type].height ?? 1;

/** Sala (ou undefined) que cobre o espaço `cell` no andar `n`, inclusive salas altas vindas de baixo. */
export function roomAt(B, state, n, cell) {
  if (n < 0) return levelOf(state, n)?.rooms.find((q) => cell >= q.x && cell < q.x + B.rooms[q.type].cells); // subsolo: só salas de 1 andar
  for (let f = Math.max(1, n - 3); f <= n; f++) {
    const floor = state.floors[f - 1];
    const r = floor?.rooms.find((q) => cell >= q.x && cell < q.x + B.rooms[q.type].cells && f + heightOf(B, q) - 1 >= n);
    if (r) return r;
  }
  return undefined;
}

/** Espaços livres contíguos que contêm `cell` no andar `n`: { start, end } (end exclusivo), ou null. */
export function freeRun(B, state, n, cell) {
  if (cell < 0 || cell >= B.cellsPerFloor || roomAt(B, state, n, cell)) return null;
  let start = cell, end = cell + 1;
  while (start > 0 && !roomAt(B, state, n, start - 1)) start--;
  while (end < B.cellsPerFloor && !roomAt(B, state, n, end)) end++;
  return { start, end };
}

/**
 * Onde colocar uma sala de `width` × `height` tocando em `cell` no andar `n`: começa no espaço
 * tocado se couber, senão desliza para a esquerda (sem deixar de cobrir o espaço tocado).
 * Os andares de cima também precisam existir e estar livres. Devolve x, ou -1.
 */
export function placeX(B, state, n, cell, width, height = 1) {
  const run = freeRun(B, state, n, cell);
  if (!run || run.end - run.start < width) return -1;
  const free = (x) => {
    for (let f = n; f < n + height; f++) { // (subsolo tem altura 1: o laço roda uma vez)
      if (!levelOf(state, f)) return false;
      for (let c = x; c < x + width; c++) if (roomAt(B, state, f, c)) return false;
    }
    return true;
  };
  for (let x = Math.min(cell, run.end - width); x >= Math.max(run.start, cell - width + 1); x--) if (free(x)) return x;
  return -1;
}

/** Andar de baixo (onde a sala está guardada) de uma sala. */
export function baseFloorOf(state, room) {
  const up = state.floors.findIndex((f) => f.rooms.includes(room));
  if (up >= 0) return up + 1;
  const down = (state.basements ?? []).findIndex((f) => f.rooms.includes(room));
  return down >= 0 ? -(down + 1) : 0;
}
