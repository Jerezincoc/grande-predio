// Grade do prédio: cada andar tem `cellsPerFloor` espaços lado a lado. Uma sala ocupa `cells`
// espaços de largura e `height` andares de altura (padrão 1), guardada no andar de baixo.

const heightOf = (B, r) => B.rooms[r.type].height ?? 1;

/** Sala (ou undefined) que cobre o espaço `cell` no andar `n`, inclusive salas altas vindas de baixo. */
export function roomAt(B, state, n, cell) {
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
    for (let f = n; f < n + height; f++) {
      if (!state.floors[f - 1]) return false;
      for (let c = x; c < x + width; c++) if (roomAt(B, state, f, c)) return false;
    }
    return true;
  };
  for (let x = Math.min(cell, run.end - width); x >= Math.max(run.start, cell - width + 1); x--) if (free(x)) return x;
  return -1;
}

/** Andar de baixo (onde a sala está guardada) de uma sala. */
export function baseFloorOf(state, room) {
  return state.floors.findIndex((f) => f.rooms.includes(room)) + 1;
}
