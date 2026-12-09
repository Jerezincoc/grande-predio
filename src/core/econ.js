// Fórmulas de custo, tempo e renda. Funções puras: recebem os parâmetros (B) e o estado.
import { phaseOf } from './clock.js';
import { allRooms } from './grid.js';
import { productionMult, resourceState } from './resources.js';
import { residentBonus } from './residents.js';

/** Quantas salas do tipo já existem (prontas ou em obra). Sobe o custo das próximas. */
export function roomCount(state, type) {
  let n = 0;
  for (const r of allRooms(state)) if (r.type === type) n++;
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
export function roomIncome(B, type, floorNumber, phase, bonus = 1) {
  const r = B.rooms[type];
  return r.income * (1 + B.floorIncomeMult * (floorNumber - 1)) * r.mult[phase] * bonus;
}

/** Quantas pessoas uma Central de Cobrança no nível `level` atende. */
export const centralCapacity = (def, level) => def.central.baseCapacity + def.central.perLevel * (level - 1);

/** Custo de subir a Central do nível `level` para o seguinte (null no nível máximo). */
export function upgradeCost(def, level) {
  const c = def.central;
  return level >= c.maxLevel ? null : Math.round(c.upgradeCost * c.upgradeRate ** (level - 1));
}

/** Capacidade total de atendimento (pessoas), somando as centrais prontas. */
export function totalCapacity(B, state) {
  let cap = 0;
  for (const f of state.floors) for (const r of f.rooms) if (!r.building && B.rooms[r.type].central) cap += centralCapacity(B.rooms[r.type], r.level);
  return cap;
}

/** Pessoas que precisam de atendimento numa sala de renda. */
export const peopleOf = (B, type) => (B.rooms[type].income > 0 ? Math.max(1, B.rooms[type].people ?? 0) : 0);

/**
 * Salas com cobrança automática: as mais antigas primeiro, até esgotar a capacidade das centrais.
 * Devolve { auto: Set de ids, used, capacity }.
 */
export function collection(B, state) {
  const capacity = totalCapacity(B, state);
  const rooms = state.floors.flatMap((f) => f.rooms).filter((r) => !r.building && peopleOf(B, r.type) > 0);
  rooms.sort((a, b) => a.id - b.id);
  const auto = new Set();
  let used = 0;
  for (const r of rooms) {
    const need = peopleOf(B, r.type);
    if (used + need <= capacity) { auto.add(r.id); used += need; }
  }
  return { auto, used, capacity, total: rooms.reduce((n, r) => n + peopleOf(B, r.type), 0) };
}

/** Quanto uma sala guarda no máximo antes de parar de render (renda de `stockSeconds` da sala, ou `capSeconds`). */
export const stockCap = (B, type, floorNumber) =>
  B.rooms[type].income * (1 + B.floorIncomeMult * (floorNumber - 1)) * (B.rooms[type].stockSeconds ?? B.collect.capSeconds);

/** Produção total por segundo no tempo de jogo atual (vá para o caixa ou fique nas salas). */
export function incomePerSecond(B, state, phase = phaseOf(B, state.time)) {
  let total = 0;
  const bonus = residentBonus(B, state);
  const res = resourceState(B, state, phase);
  state.floors.forEach((f, i) => {
    for (const r of f.rooms) if (!r.building) total += roomIncome(B, r.type, i + 1, phase, bonus) * productionMult(B, res, r.type);
  });
  return total;
}
