// Fórmulas de custo, tempo e renda. Funções puras: recebem os parâmetros (B) e o estado.
import { hourOf, phaseOf, phaseSampleHour } from './clock.js';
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

/** Multiplicador de renda do nível da sala (1 no nível 1). */
export function levelMult(B, level = 1) {
  const L = B.levels;
  let m = 1 + L.bonus * (level - 1);
  for (const [at, f] of L.marcos) if (level >= at) m *= f;
  return m;
}

/** Custo de subir a sala do nível `level` para o seguinte (null no nível máximo). */
export function roomLevelCost(B, floorNumber, type, level) {
  if (level >= B.levels.max) return null;
  return Math.round(B.rooms[type].baseCost * B.levels.costMult * B.levels.rate ** (level - 1) * B.floorCostMult ** (floorNumber - 1));
}

/** Duração da reforma que sobe a sala de nível: uma obra base da sala, no andar dela. */
export const roomLevelTime = (B, floorNumber, type) => B.rooms[type].baseTime * B.levels.timeMult * (1 + B.floorTimeMult * (floorNumber - 1));

/** Faixa de acabamento da arte (0 básica, 1 arrumada, 2 refinada) para o nível da sala. */
export const visualTier = (B, level = 1) => B.levels.reformaAt.filter((n) => level >= n).length;

/** Renda por segundo de uma sala pronta, na fase do dia dada. */
export function roomIncome(B, type, floorNumber, phase, bonus = 1, level = 1) {
  const r = B.rooms[type];
  return r.income * (1 + B.floorIncomeMult * (floorNumber - 1)) * r.mult[phase] * bonus * levelMult(B, level);
}

/**
 * Renda por segundo REAL de uma sala pronta: a fórmula da sala vezes a cobertura de recursos, a satisfação,
 * a manutenção e o almoço (resources.js). É a que a simulação, o HUD e a ficha usam.
 */
export function effectiveRoomIncome(B, state, floorNumber, room, phase, level = room.level, res = resourceState(B, state, phase)) {
  return roomIncome(B, room.type, floorNumber, phase, residentBonus(B, state), level) * productionMult(B, res, room.type);
}

/**
 * Renda efetiva de uma sala numa fase, para projeções (ficha): na fase atual vale a hora de agora; nas outras,
 * uma hora compatível com a fase (o desconto do almoço, por exemplo, não vaza para o entardecer).
 */
export function projectedRoomIncome(B, state, floorNumber, room, phase, level = room.level) {
  const hour = phase === phaseOf(B, state.time) ? hourOf(B, state.time) : phaseSampleHour(B, phase);
  return effectiveRoomIncome(B, state, floorNumber, room, phase, level, resourceState(B, state, phase, hour));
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
export const stockCap = (B, type, floorNumber, level = 1) =>
  B.rooms[type].income * (1 + B.floorIncomeMult * (floorNumber - 1)) * (B.rooms[type].stockSeconds ?? B.collect.capSeconds) * levelMult(B, level);

/** Produção total por segundo no tempo de jogo atual (vá para o caixa ou fique nas salas). */
export function incomePerSecond(B, state, phase = phaseOf(B, state.time)) {
  let total = 0;
  const bonus = residentBonus(B, state);
  const res = resourceState(B, state, phase);
  state.floors.forEach((f, i) => {
    for (const r of f.rooms) if (!r.building) total += roomIncome(B, r.type, i + 1, phase, bonus, r.level) * productionMult(B, res, r.type); // = effectiveRoomIncome
  });
  return total;
}
