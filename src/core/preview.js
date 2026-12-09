// Pré-visualização de uma obra: onde a sala vai ficar, se cabe e quanto custa. Função pura.
import { canBuildRoom } from './actions.js';
import { roomCost, roomTime } from './econ.js';
import { freeRun, placeX } from './grid.js';

/**
 * `cell` é o espaço escolhido pelo jogador. Devolve { x, width, height, ok, reason, cost, time }.
 * Quando não cabe, `x` é a melhor posição para mostrar o fantasma em vermelho.
 */
export function previewBuild(B, state, floor, cell, type) {
  const def = B.rooms[type];
  const height = def.height ?? 1;
  const check = canBuildRoom(B, state, floor, cell, type);
  let x = placeX(B, state, floor, cell, def.cells, height);
  if (x < 0) x = Math.max(0, Math.min(cell, B.cellsPerFloor - def.cells));
  return {
    x, width: def.cells, height, ok: check.ok, reason: check.reason,
    cost: roomCost(B, state, floor, type), time: roomTime(B, state, floor, type),
  };
}

/** Move a escolha um espaço para a esquerda/direita dentro do mesmo vão livre. Devolve o novo `cell` (ou o mesmo). */
export function shiftCell(B, state, floor, cell, dir) {
  const run = freeRun(B, state, floor, cell);
  if (!run) return cell;
  return Math.min(run.end - 1, Math.max(run.start, cell + dir));
}
