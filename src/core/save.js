import { SAVE_VERSION, createState } from './state.js';

export const SAVE_KEY = 'grande-predio:save';

/** Valida o formato mínimo; devolve o estado, ou null se o save estiver quebrado. */
export function migrate(B, raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.version !== SAVE_VERSION) return null; // versão futura ou anterior ao jogo estável: recomeça
  // Quando o jogo estabilizar, migrações de versão para versão entram aqui.
  const base = createState(B);
  const ok =
    Array.isArray(raw.floors) && raw.floors.length > 0 && Array.isArray(raw.jobs) &&
    Number.isFinite(raw.money) && Number.isFinite(raw.time);
  if (!ok) return null;
  return { ...base, ...raw, stats: { ...base.stats, ...raw.stats }, version: SAVE_VERSION };
}

/** `storage` é qualquer objeto com getItem/setItem/removeItem (localStorage no navegador). */
export function save(storage, state, nowMs) {
  state.savedAt = nowMs;
  try {
    storage.setItem(SAVE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false; // cota cheia ou modo privado: o jogo segue, só não grava
  }
}

export function load(B, storage) {
  try {
    const text = storage.getItem(SAVE_KEY);
    return text ? migrate(B, JSON.parse(text)) : null;
  } catch {
    return null;
  }
}

export const wipe = (storage) => storage.removeItem(SAVE_KEY);
