import { BALANCE } from '../src/core/balance.js';
import { levelOf } from '../src/core/grid.js';
import { createState } from '../src/core/state.js';
import { finishedTutorial } from '../src/core/tutorial.js';

export const B = BALANCE;
/** Balanceamento sem bloqueios por moradores, para testes que não tratam disso. */
export const BFree = structuredClone(BALANCE);
for (const r of Object.values(BFree.rooms)) delete r.unlock;
/** Partida nova SEM tutorial e sem limite prático de fila (os testes de regras não dependem dele); passe `tutorial: newTutorial()` para testá-lo. */
export const newState = (over = {}) => Object.assign(createState(B), { tutorial: finishedTutorial(), shop: { queue: 99, deposit: 0 } }, over) // fila grande: os testes de regras enfileiram à vontade;
export const memStorage = () => {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: (i) => [...m.keys()][i] ?? null,
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => m.set(k, v),
    removeItem: (k) => m.delete(k),
  };
};

/** Coloca uma sala pronta direto no estado (sem passar pela obra). */
export function addRoom(state, floor, type, x, extra = {}) {
  const room = { id: state.nextRoomId++, type, x, building: false, stock: 0, level: 1, ...extra };
  levelOf(state, floor).rooms.push(room);
  return room;
}
