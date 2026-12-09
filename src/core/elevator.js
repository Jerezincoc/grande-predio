// Elevador (v0.5): infraestrutura sem espaço na grade. Cada cabine pronta soma capacidade;
// a demanda vem das salas dos andares de cima. Obra na fila, com um pedreiro.
import { phaseOf } from './clock.js';
import { canQueue } from './gems.js';

const E = (B) => B.elevator;
const no = (reason) => ({ ok: false, reason });

export const cabins = (state) => state.elevators ?? 0;
export const elevatorJob = (state) => state.jobs.find((j) => j.kind === 'elevator');

/** Capacidade (pessoas por vez): 14 + 12 por cabine pronta. A obra não conta. */
export const elevatorCapacity = (B, state) => E(B).baseCapacity + E(B).perCabin * cabins(state);

/** Preço da próxima cabine: 267 × 1,30^prontas. */
export const elevatorCost = (B, state) => Math.round(E(B).baseCost * E(B).rate ** cabins(state));

/** Demanda por andar de cima (andar 2 em diante), na fase dada. Retorna lista indexada por andar (1 = térreo, sempre 0). */
export function elevatorDemand(B, state, phase = phaseOf(B, state.time)) {
  const d = E(B).demand;
  return state.floors.map((f, i) => {
    const above = i; // andares acima do térreo
    if (above < 1) return 0;
    let w = 0;
    for (const r of f.rooms) {
      if (r.building) continue;
      const def = B.rooms[r.type];
      let e = (def.cells * (def.height ?? 1)) / d.cellRef * d.perRoom * (1 + d.perFloor * (above - 1));
      if (phase === 'noite' && (def.group === 'comercio' || def.group === 'trabalho')) e *= d.nightCommerce;
      w += e;
    }
    return w;
  });
}

/** { demand, capacity, load, perFloor }: load > 1 é gargalo (fila). */
export function elevatorLoad(B, state, phase) {
  const perFloor = elevatorDemand(B, state, phase);
  const demand = perFloor.reduce((a, b) => a + b, 0);
  const capacity = elevatorCapacity(B, state);
  return { demand, capacity, load: demand / capacity, perFloor };
}

export function canBuildElevator(B, state) {
  if (state.floors.length < E(B).minFloors) return no(`Precisa de ${E(B).minFloors} andares prontos.`);
  if (elevatorJob(state)) return no('Já há um elevador em obra.');
  if (!canQueue(B, state).ok) return no(canQueue(B, state).reason);
  if (cabins(state) >= E(B).maxCabins) return no('O prédio já tem todas as cabines.');
  if (state.money < elevatorCost(B, state)) return no('Dinheiro insuficiente.');
  return { ok: true };
}

export function buildElevator(B, state) {
  const check = canBuildElevator(B, state);
  if (!check.ok) return check;
  const total = E(B).baseTime * E(B).timeRate ** cabins(state);
  const cost = elevatorCost(B, state);
  state.money -= cost;
  state.jobs.push({ id: state.nextJobId++, kind: 'elevator', floor: 1, remaining: total, total });
  return { ok: true, cost, time: total };
}
