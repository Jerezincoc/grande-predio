// Ações do jogador. Cada uma valida, cobra e enfileira a obra; devolve { ok, reason? }.
import { floorCost, floorTime, roomCost, roomCount, roomTime } from './econ.js';
import { placeX } from './grid.js';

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

/** `cell` é o espaço tocado; a sala é encaixada a partir dele (ver grid.placeX). */
export function canBuildRoom(B, state, floor, cell, type) {
  const f = state.floors[floor - 1];
  const def = B.rooms[type];
  if (!f) return no('Esse andar ainda não existe.');
  if (!def) return no('Tipo de sala desconhecido.');
  if (def.onlyFloor && def.onlyFloor !== floor) return no(`${def.label} só pode ficar no andar ${def.onlyFloor}.`);
  if (def.max && roomCount(state, type) >= def.max) return no(`Só pode haver ${def.max} ${def.label.toLowerCase()}.`);
  if (placeX(B, f, cell, def.cells) < 0) return no('Não cabe nesse espaço.');
  if (state.money < roomCost(B, state, floor, type)) return no('Dinheiro insuficiente.');
  return { ok: true };
}

export function buildRoom(B, state, floor, cell, type) {
  const check = canBuildRoom(B, state, floor, cell, type);
  if (!check.ok) return check;
  const total = roomTime(B, state, floor, type);
  state.money -= roomCost(B, state, floor, type);
  const id = state.nextRoomId++;
  const x = placeX(B, state.floors[floor - 1], cell, B.rooms[type].cells);
  state.floors[floor - 1].rooms.push({ id, type, x, building: true });
  state.jobs.push({ id: state.nextJobId++, kind: 'room', floor, roomId: id, remaining: total, total });
  return { ok: true };
}

export function hireBuilder(B, state, cost) {
  if (state.builders >= B.builders.max) return no('Já são pedreiros demais.');
  if (state.money < cost) return no('Dinheiro insuficiente.');
  state.money -= cost;
  state.builders += 1;
  return { ok: true };
}
