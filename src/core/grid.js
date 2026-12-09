// Grade do andar: `cellsPerFloor` espaços lado a lado; cada sala ocupa `cells` espaços seguidos.

/** Sala (ou undefined) que cobre o espaço `cell` do andar. */
export function roomAt(B, floor, cell) {
  return floor.rooms.find((r) => cell >= r.x && cell < r.x + B.rooms[r.type].cells);
}

/** Espaços livres contíguos que contêm `cell`: { start, end } (end exclusivo), ou null se ocupado. */
export function freeRun(B, floor, cell) {
  if (cell < 0 || cell >= B.cellsPerFloor || roomAt(B, floor, cell)) return null;
  let start = cell, end = cell + 1;
  while (start > 0 && !roomAt(B, floor, start - 1)) start--;
  while (end < B.cellsPerFloor && !roomAt(B, floor, end)) end++;
  return { start, end };
}

/**
 * Onde colocar uma sala de `width` espaços tocando em `cell`: começa no espaço tocado se couber,
 * senão desliza para a esquerda dentro do trecho livre. Devolve x, ou -1 se não couber.
 */
export function placeX(B, floor, cell, width) {
  const run = freeRun(B, floor, cell);
  if (!run || run.end - run.start < width) return -1;
  return Math.min(cell, run.end - width);
}
