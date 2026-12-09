// Fórmulas de custo, tempo e renda. Funções puras: recebem os parâmetros (B) e o estado.
import { phaseOf } from './clock.js';

/** Quantas salas do tipo já existem (prontas ou em obra). Sobe o custo das próximas. */
export function roomCount(state, type) {
  let n = 0;
  for (const f of state.floors) for (const s of f.slots) if (s && s.type === type) n++;
  return n;
}

/** Custo do esqueleto do andar `n` (n >= 2). */
export const floorCost = (B, n) => Math.round(B.skeleton.baseCost * B.skeleton.rate ** (n - 2));

/** Tempo de obra do esqueleto do andar `n`, em segundos. */
export const floorTime = (B, n) => B.skeleton.baseTime * (1 + B.skeleton.timePerFloor * (n - 1));

/** Custo da próxima sala `type` no andar `n`: base × taxa^k × 1,10^(andar-1). */
export function roomCost(B, state, n, type) {
  const r = B.rooms[type];
  return Math.round(r.baseCost * r.rate ** roomCount(state, type) * B.floorCostMult ** (n - 1));
}

/** Tempo de obra da próxima sala `type` no andar `n`, em segundos. */
export function roomTime(B, state, n, type) {
  const r = B.rooms[type];
  return r.baseTime * (1 + B.floorTimeMult * (n - 1)) * B.repeatTimeMult ** roomCount(state, type);
}

/** Renda por segundo de uma sala pronta, na fase do dia dada. */
export function roomIncome(B, type, floorNumber, phase) {
  const r = B.rooms[type];
  return r.income * (1 + B.floorIncomeMult * (floorNumber - 1)) * r.mult[phase];
}

/** Renda total por segundo no tempo de jogo atual. */
export function incomePerSecond(B, state, phase = phaseOf(B, state.time)) {
  let total = 0;
  state.floors.forEach((f, i) => {
    for (const s of f.slots) if (s && !s.building) total += roomIncome(B, s.type, i + 1, phase);
  });
  return total;
}
