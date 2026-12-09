// Ações do jogador. Cada uma valida, cobra e enfileira a obra; devolve { ok, reason? }.
import { floorCost, floorTime, roomCost, roomTime } from './econ.js';

const no = (reason) => ({ ok: false, reason });

export const pendingFloorJob = (state) => state.jobs.find((j) => j.kind === 'floor');

export function canBuildFloor(B, state) {
  if (pendingFloorJob(state)) return no('Já há um andar em obra.');
  const n = state.floors.length + 1;
  if (n > B.maxFloors) return no('O prédio chegou ao limite de andares.');
  if (state.money < floorCost(B, n)) return no('Dinheiro insuficiente.');
  return { ok: true };
}

export function buildFloor(B, state) {
  const check = canBuildFloor(B, state);
  if (!check.ok) return check;
  const n = state.floors.length + 1;
  const total = floorTime(B, n);
  state.money -= floorCost(B, n);
  state.jobs.push({ id: state.nextJobId++, kind: 'floor', floor: n, remaining: total, total });
  return { ok: true };
}

export function canBuildRoom(B, state, floor, slot, type) {
  const f = state.floors[floor - 1];
  if (!f) return no('Esse andar ainda não existe.');
  if (!B.rooms[type]) return no('Tipo de sala desconhecido.');
  if (slot < 0 || slot >= f.slots.length) return no('Vaga inválida.');
  if (f.slots[slot]) return no('Essa vaga já está ocupada.');
  if (state.money < roomCost(B, state, floor, type)) return no('Dinheiro insuficiente.');
  return { ok: true };
}

export function buildRoom(B, state, floor, slot, type) {
  const check = canBuildRoom(B, state, floor, slot, type);
  if (!check.ok) return check;
  const total = roomTime(B, state, floor, type);
  state.money -= roomCost(B, state, floor, type);
  state.floors[floor - 1].slots[slot] = { type, building: true };
  state.jobs.push({ id: state.nextJobId++, kind: 'room', floor, slot, type, remaining: total, total });
  return { ok: true };
}

export function hireBuilder(B, state, cost) {
  if (state.builders >= B.builders.max) return no('Já são pedreiros demais.');
  if (state.money < cost) return no('Dinheiro insuficiente.');
  state.money -= cost;
  state.builders += 1;
  return { ok: true };
}
