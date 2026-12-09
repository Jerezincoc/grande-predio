// Ações do jogador. Cada uma valida, cobra e enfileira a obra; devolve { ok, reason? }.
import { floorCost, floorTime, roomCost, roomCount, roomLevelCost, roomLevelTime, roomTime, upgradeCost, visualTier } from './econ.js';
import { placeX } from './grid.js';
import { lockReason } from './residents.js';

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
  const locked = lockReason(B, state, type);
  if (locked) return no(`${def.label} bloqueado: ${locked.toLowerCase()}.`);
  if (def.onlyFloor && def.onlyFloor !== floor) return no(`${def.label} só pode ficar no andar ${def.onlyFloor}.`);
  if (def.max && roomCount(state, type) >= def.max) return no(`Só pode haver ${def.max} ${def.label.toLowerCase()}.`);
  const h = def.height ?? 1;
  if (floor + h - 1 > state.floors.length) return no('Precisa de um andar acima para essa sala.');
  if (placeX(B, state, floor, cell, def.cells, h) < 0) return no('Não cabe nesse espaço.');
  if (state.money < roomCost(B, state, floor, type)) return no('Dinheiro insuficiente.');
  return { ok: true };
}

export function buildRoom(B, state, floor, cell, type) {
  const check = canBuildRoom(B, state, floor, cell, type);
  if (!check.ok) return check;
  const total = roomTime(B, state, floor, type);
  state.money -= roomCost(B, state, floor, type);
  const id = state.nextRoomId++;
  const x = placeX(B, state, floor, cell, B.rooms[type].cells, B.rooms[type].height ?? 1);
  state.floors[floor - 1].rooms.push({ id, type, x, building: true, stock: 0, level: 1 });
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

/** Coleta a renda guardada numa sala (toque). Devolve { ok, amount }. */
export function collectRoom(state, floor, roomId) {
  const room = state.floors[floor - 1]?.rooms.find((r) => r.id === roomId);
  if (!room || room.building) return { ok: false, amount: 0 };
  const amount = Math.floor(room.stock);
  if (amount < 1) return { ok: false, amount: 0 };
  room.stock -= amount;
  state.money += amount;
  state.stats.earned += amount;
  state.stats.collects = (state.stats.collects ?? 0) + 1;
  return { ok: true, amount };
}

/** Sobe o nível da Central de Cobrança (instantâneo, só dinheiro). */
export function upgradeCentral(B, state, floor, roomId) {
  const room = state.floors[floor - 1]?.rooms.find((r) => r.id === roomId);
  const def = room && B.rooms[room.type];
  if (!def?.central || room.building) return no('Só a Central de Cobrança pronta pode melhorar.');
  const cost = upgradeCost(def, room.level);
  if (cost === null) return no('Já está no nível máximo.');
  if (state.money < cost) return no('Dinheiro insuficiente.');
  state.money -= cost;
  room.level += 1;
  return { ok: true };
}

export const upgradeJob = (state, roomId) => state.jobs.find((j) => j.kind === 'upgrade' && j.roomId === roomId);

/**
 * Reforma que sobe um nível de uma sala de renda: paga na hora, entra na fila de obras e o nível
 * só muda na entrega (até lá vale a taxa anterior e dá para coletar). `reform` = traz acabamento novo.
 */
export function upgradeRoom(B, state, floor, roomId) {
  const room = state.floors[floor - 1]?.rooms.find((r) => r.id === roomId);
  const def = room && B.rooms[room.type];
  if (!def || room.building) return no('Só uma sala pronta pode melhorar.');
  if (def.central) return no('A Central melhora pelo próprio botão.');
  if (!(def.income > 0)) return no('Essa sala não tem nível.');
  if (upgradeJob(state, roomId)) return no('Essa sala já está em reforma.');
  const cost = roomLevelCost(B, floor, room.type, room.level);
  if (cost === null) return no('Já está no nível máximo.');
  if (state.money < cost) return no('Dinheiro insuficiente.');
  const total = roomLevelTime(B, floor, room.type);
  state.money -= cost;
  state.jobs.push({ id: state.nextJobId++, kind: 'upgrade', floor, roomId, toLevel: room.level + 1, remaining: total, total });
  return { ok: true, level: room.level + 1, cost, time: total, reform: visualTier(B, room.level + 1) > visualTier(B, room.level) };
}
