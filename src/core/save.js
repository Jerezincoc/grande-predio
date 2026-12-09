import { SAVE_VERSION, createState } from './state.js';
import { sanitize } from './sanitize.js';
import { finishedTutorial } from './tutorial.js';

export const SAVE_KEY = 'grande-predio:save';

function migrateV2(raw) {
  if (!Array.isArray(raw.floors)) return raw;
  const floors = raw.floors.map((f) => ({ ...f, rooms: (f.rooms ?? []).map((r) => ({ stock: 0, level: 1, ...r })) }));
  return { ...raw, floors, version: 3 };
}

/** Valida o formato mínimo; devolve o estado, ou null se o save estiver quebrado. */
export function migrate(B, raw) {
  if (!raw || typeof raw !== 'object') return null;
  if (raw.version === 2) raw = migrateV2(raw); // v3 acrescentou stock e level às salas
  if (raw.version === 3) raw = { ...raw, resident: { xp: 0, level: 1 }, version: 4 }; // v4: moradores
  if (raw.version === 4) raw = { ...raw, tutorial: finishedTutorial(), version: 5 }; // v5: tutorial (quem já jogava não passa por ele)
  if (raw.version !== SAVE_VERSION) return null; // versão futura ou desconhecida: recomeça
  // Quando o jogo estabilizar, migrações de versão para versão entram aqui.
  const base = createState(B);
  const ok =
    Array.isArray(raw.floors) && raw.floors.length > 0 && Array.isArray(raw.jobs) &&
    Number.isFinite(raw.money) && Number.isFinite(raw.time);
  if (!ok) return null;
  return { ...base, ...raw, stats: { ...base.stats, ...raw.stats }, resident: { ...base.resident, ...raw.resident }, tutorial: { ...base.tutorial, ...raw.tutorial }, version: SAVE_VERSION };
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

function backup(storage, text) {
  try { storage.setItem(`${SAVE_KEY}-backup`, text); } catch { /* sem espaço: segue sem cópia */ }
}

export function load(B, storage) {
  try {
    const text = storage.getItem(SAVE_KEY);
    const m = text ? migrate(B, JSON.parse(text)) : null;
    if (text && !m) backup(storage, text); // save ilegível: guarda cópia antes que o próximo salvamento o sobrescreva
    return m && sanitize(B, m);
  } catch {
    try { const t = storage.getItem(SAVE_KEY); if (t) backup(storage, t); } catch { /* ignora */ }
    return null;
  }
}

export const wipe = (storage) => { storage.removeItem(SAVE_KEY); storage.removeItem(`${SAVE_KEY}-backup`); };
