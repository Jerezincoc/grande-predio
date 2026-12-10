// Ações do jogador. Cada uma valida, cobra e enfileira a obra; devolve { ok, reason? }.
import { floorCost, floorTime, roomCost, roomCount, roomLevelCost, roomLevelTime, roomTime, upgradeCost, visualTier } from './econ.js';
import { pendingDigJob, pendingFloorJob } from './builders.js';
import { levelOf, placeX } from './grid.js';
import { tutorialBlocked, tutorialReserve } from './tutorial.js';
import { tutorialRepack } from './tutorial-placement.js';
import { lockReason } from './residents.js';
import { canQueue } from './gems.js';

const no = (reason) => ({ ok: false, reason });

export { pendingFloorJob };

export function canBuildFloor(B, state) {
  if (pendingFloorJob(state)) return no('Já há um andar em obra.');
  if (!canQueue(B, state).ok) return no(canQueue(B, state).reason);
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

/** Há onde pôr a sala `def` em algum espaço do andar em que ela deveria ficar? */
function fitsOnFloor(B, state, def) {
  for (let c = 0; c < B.cellsPerFloor; c++) if (placeX(B, state, def.onlyFloor, c, def.cells, def.height ?? 1) >= 0) return true;
  return false;
}

/** `cell` é o espaço tocado; a sala é encaixada a partir dele (ver grid.placeX). */
export function canBuildRoom(B, state, floor, cell, type) {
  if (type === 'lobby') return no('O Lobby é uma obra do acesso do térreo.');
  const f = levelOf(state, floor);
  const def = B.rooms[type];
  if (!f) return no(floor < 0 ? 'Esse subsolo ainda não foi escavado.' : 'Esse andar ainda não existe.');
  if (!canQueue(B, state).ok) return no(canQueue(B, state).reason);
  if (!def) return no('Tipo de sala desconhecido.');
  if (def.basement && floor > 0) return no(`${def.label} só funciona no subsolo.`);
  if (!def.basement && floor < 0) return no(`${def.label} não vai no subsolo: lá ficam energia, água e lixo.`);
  const locked = lockReason(B, state, type);
  if (locked) return no(`${def.label} bloqueado: ${locked.toLowerCase()}.`);
  if (def.onlyFloor && def.onlyFloor !== floor && !(floor === def.fallbackFloor && !fitsOnFloor(B, state, def))) {
    return no(`${def.label} só pode ficar no andar ${def.onlyFloor}.`);
  }
  if (def.max && roomCount(state, type) >= def.max) return no(`Só pode haver ${def.max} ${def.label.toLowerCase()}.`);
  const cap = floor > 25 && def.maxPerFloorAbove25 ? def.maxPerFloorAbove25 : def.maxPerFloor;
  if (cap && f.rooms.filter((r) => r.type === type).length >= cap) return no(`Só cabem ${cap} ${def.label.toLowerCase()} por andar${floor > 25 ? ' acima do 25º' : ''}.`);
  const h = def.height ?? 1;
  if (floor > 0 && floor + h - 1 > state.floors.length) return no('Precisa de um andar acima para essa sala.');
  const x = placeX(B, state, floor, cell, def.cells, h);
  if (x < 0) return no('Não cabe nesse espaço.');
  const reserve = tutorialReserve(B, state, floor, x, type);
  if (reserve) return no(reserve);
  if (state.money < roomCost(B, state, Math.abs(floor), type)) return no('Dinheiro insuficiente.');
  return { ok: true };
}

export function buildRoom(B, state, floor, cell, type) {
  const check = canBuildRoom(B, state, floor, cell, type);
  if (!check.ok) return check;
  const total = roomTime(B, state, Math.abs(floor), type);
  state.money -= roomCost(B, state, Math.abs(floor), type);
  const id = state.nextRoomId++;
  const x = placeX(B, state, floor, cell, B.rooms[type].cells, B.rooms[type].height ?? 1);
  levelOf(state, floor).rooms.push({ id, type, x, building: true, stock: 0, level: 1 });
  state.jobs.push({ id: state.nextJobId++, kind: 'room', floor, roomId: id, remaining: total, total });
  return { ok: true };
}

/** Aplica só o encaixe mostrado na prévia. As obras continuam referenciando as mesmas salas. */
export function repackTutorial(B, state, preview) {
  const moves = tutorialBlocked(B, state) && tutorialRepack(B, state);
  if (!moves || JSON.stringify(moves) !== JSON.stringify(preview)) return no('O encaixe mudou. Reveja a prévia.');
  for (const move of moves) state.floors[0].rooms.find((r) => r.id === move.id).x = move.to;
  return { ok: true };
}

export const lobbyJob = (state) => state.jobs.find((job) => job.kind === 'lobby');

export function canBuildLobby(B, state) {
  if (state.lobby) return no(state.lobby.building ? 'O Lobby já está em obra.' : 'O Lobby já está pronto.');
  const locked = lockReason(B, state, 'lobby');
  if (locked) return no(`${locked}.`);
  const queue = canQueue(B, state);
  if (!queue.ok) return queue;
  if (state.money < roomCost(B, state, 1, 'lobby')) return no('Dinheiro insuficiente.');
  return { ok: true };
}

export function buildLobby(B, state) {
  const check = canBuildLobby(B, state);
  if (!check.ok) return check;
  const total = roomTime(B, state, 1, 'lobby');
  const id = state.nextRoomId++;
  state.money -= roomCost(B, state, 1, 'lobby');
  state.lobby = { id, building: true };
  state.jobs.push({ id: state.nextJobId++, kind: 'lobby', floor: 1, roomId: id, remaining: total, total });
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
  const room = levelOf(state, floor)?.rooms.find((r) => r.id === roomId);
  if (!room || room.building) return { ok: false, amount: 0 };
  const amount = Math.floor(room.stock);
  if (amount < 1) return { ok: false, amount: 0 };
  room.stock -= amount;
  state.money += amount;
  state.stats.earned += amount;
  // só a parte gerada com o jogo aberto conta como ganho de sessão; o que juntou na ausência fica de fora
  const fromAbsence = Math.min(room.stockOff ?? 0, amount);
  room.stockOff = Math.max(0, (room.stockOff ?? 0) - amount);
  state.stats.earnedActive = (state.stats.earnedActive ?? 0) + amount - fromAbsence;
  state.stats.collects = (state.stats.collects ?? 0) + 1;
  return { ok: true, amount };
}

/** Sobe o nível da Central de Cobrança (instantâneo, só dinheiro). */
export function upgradeCentral(B, state, floor, roomId) {
  const room = levelOf(state, floor)?.rooms.find((r) => r.id === roomId);
  const def = room && B.rooms[room.type];
  if (!def?.central || room.building) return no('Só a Central de Cobrança pronta pode melhorar.');
  const cost = upgradeCost(def, room.level);
  if (cost === null) return no('Já está no nível máximo.');
  if (state.money < cost) return no('Dinheiro insuficiente.');
  state.money -= cost;
  room.level += 1;
  return { ok: true };
}

// ----- subsolo

/** Custo e tempo da próxima escavação (B1, B2, B3). */
export const digCost = (B, state) => Math.round(B.basement.digBase * B.basement.digRate ** state.basements.length);
export const digTime = (B, state) => B.basement.digTime * B.basement.digTimeRate ** state.basements.length;

export function canDigBasement(B, state) {
  const b = B.basement;
  if (state.floors.length < b.unlockFloors) return no(`O subsolo libera com ${b.unlockFloors} andares.`);
  if (pendingDigJob(state)) return no('Já há uma escavação em andamento.');
  if (state.basements.length >= b.max) return no(`O prédio só aguenta ${b.max} subsolos.`);
  if (!canQueue(B, state).ok) return no(canQueue(B, state).reason);
  if (state.money < digCost(B, state)) return no('Dinheiro insuficiente.');
  return { ok: true };
}

/** Escava o próximo subsolo: cobra, entra na fila de obras (job kind 'dig', floor = -(n+1)). */
export function digBasement(B, state) {
  const check = canDigBasement(B, state);
  if (!check.ok) return check;
  const total = digTime(B, state);
  state.money -= digCost(B, state);
  state.jobs.push({ id: state.nextJobId++, kind: 'dig', floor: -(state.basements.length + 1), remaining: total, total });
  return { ok: true };
}

/** Tipos de sala que fazem sentido no piso `floor` (subsolo: só as de subsolo; andares: as outras). */
export const typesForLevel = (B, floor) => Object.keys(B.rooms).filter((t) => t !== 'lobby' && !B.rooms[t].wip && !!B.rooms[t].basement === floor < 0);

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
  if (!canQueue(B, state).ok) return no(canQueue(B, state).reason);
  const cost = roomLevelCost(B, floor, room.type, room.level);
  if (cost === null) return no('Já está no nível máximo.');
  if (state.money < cost) return no('Dinheiro insuficiente.');
  const total = roomLevelTime(B, floor, room.type);
  state.money -= cost;
  state.jobs.push({ id: state.nextJobId++, kind: 'upgrade', floor, roomId, toLevel: room.level + 1, remaining: total, total });
  return { ok: true, level: room.level + 1, cost, time: total, reform: visualTier(B, room.level + 1) > visualTier(B, room.level) };
}
