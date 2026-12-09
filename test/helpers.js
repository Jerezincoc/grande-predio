import { BALANCE } from '../src/core/balance.js';
import { createState } from '../src/core/state.js';

export const B = BALANCE;
export const newState = (over = {}) => Object.assign(createState(B), over);
export const memStorage = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) };
};
