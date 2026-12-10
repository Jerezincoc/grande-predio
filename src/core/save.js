import { SAVE_VERSION, createState } from './state.js';
import { sanitize } from './sanitize.js';
import { finishedTutorial } from './tutorial.js';
import { BALANCE } from './balance.js';

export const SAVE_KEY = 'grande-predio:save';
export const QUARANTINE_KEY = `${SAVE_KEY}-quarentena`;
const LEGACY_BACKUP_KEY = `${SAVE_KEY}-backup`;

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
  if (raw.version === 5) raw = { ...raw, rev: 0, version: 6 }; // v6: revisão do save (detecta gravação de outra aba)
  if (raw.version === 6) raw = { ...raw, version: 7 }; // v7: gemas, compras e missões (os campos novos nascem de createState)
  if (raw.version === 7) raw = { ...raw, basements: [], version: 8 }; // v8: subsolos
  if (raw.version !== SAVE_VERSION) return null;
  // Quando o jogo estabilizar, migrações de versão para versão entram aqui.
  const base = createState(B);
  const ok =
    Array.isArray(raw.floors) && raw.floors.length > 0 && Array.isArray(raw.jobs) &&
    Number.isFinite(raw.money) && Number.isFinite(raw.time);
  if (!ok) return null;
  return { ...base, ...raw, stats: { ...base.stats, ...raw.stats }, shop: { ...base.shop, ...raw.shop }, basements: Array.isArray(raw.basements) ? raw.basements : [], missions: { ...base.missions, ...raw.missions }, resident: { ...base.resident, ...raw.resident }, tutorial: { ...base.tutorial, ...raw.tutorial }, version: SAVE_VERSION };
}

const revision = (rev) => Number.isSafeInteger(rev) && rev >= 0 ? rev : 0;

export function parseSave(B, text) {
  try {
    const state = migrate(B, JSON.parse(text));
    if (!state) return null;
    state.rev = revision(state.rev);
    return sanitize(B, state);
  } catch { return null; }
}

export function readSaveText(storage) {
  try { return storage.getItem(SAVE_KEY); } catch { return undefined; }
}

function* quarantineKeys(storage) {
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    if (key?.startsWith(`${QUARANTINE_KEY}:`)) yield key;
  }
}

export function quarantineSave(storage, text) {
  try {
    for (const key of quarantineKeys(storage)) if (storage.getItem(key) === text) return true;
    // Abas podem arquivar ao mesmo tempo. Cada cópia recebe sua própria chave.
    const id = [...crypto.getRandomValues(new Uint32Array(4))].join('-');
    const key = `${QUARANTINE_KEY}:${id}`;
    storage.setItem(key, text);
    return storage.getItem(key) === text;
  } catch { return false; }
}

export function quarantinedSaves(B, storage) {
  const texts = new Set();
  try {
    for (const key of quarantineKeys(storage)) {
      const text = storage.getItem(key);
      if (text !== null) texts.add(text);
    }
    const legacy = storage.getItem(LEGACY_BACKUP_KEY);
    if (legacy !== null) texts.add(legacy);
    const active = storage.getItem(SAVE_KEY);
    if (active !== null && !parseSave(B, active)) texts.add(active);
  } catch { /* devolve as cópias que conseguiu ler */ }
  return [...texts];
}

/**
 * Grava a partida e CONFIRMA lendo de volta. `storage` é qualquer objeto com getItem/setItem/removeItem
 * (localStorage no navegador). `simulatedAtMs` é a data (relógio real, ms) até onde o estado foi de fato
 * simulado: é daí que o tempo offline vai contar, e não do instante em que gravamos.
 * Devolve { status, savedAt } e, quando a cópia confere, o texto gravado:
 *  - 'ok'        gravou e a leitura de volta confere;
 *  - 'temporary' o navegador só tem memória (vale enquanto a aba estiver aberta);
 *  - 'failed'    cota cheia, modo privado ou escrita recusada (o estado em memória fica intacto);
 *  - 'conflict'  outra aba alterou o save.
 * Uma gravação temporária confirmada avança `state.rev`; `state.savedAt` indica o último save durável.
 */
export function saveGame(storage, state, simulatedAtMs, { expected, B = BALANCE } = {}) {
  const result = (status) => ({ status, savedAt: state.savedAt });
  try {
    const previous = storage.getItem(SAVE_KEY);
    if (expected !== undefined && previous !== expected) return result('conflict');
    const stored = previous === null ? null : parseSave(B, previous);
    const rev = revision(state.rev);
    if (stored && stored.rev > rev) return result('conflict');
    if (previous !== null && !stored && !quarantineSave(storage, previous)) return result('failed');
    const next = rev + 1;
    const text = JSON.stringify({ ...state, rev: next, savedAt: simulatedAtMs });
    // Confere de novo após preparar o JSON. localStorage não oferece uma escrita condicional atômica.
    if (storage.getItem(SAVE_KEY) !== previous) return result('conflict');
    storage.setItem(SAVE_KEY, text);
    const written = storage.getItem(SAVE_KEY);
    if (written !== text) return result(written === previous ? 'failed' : 'conflict');
    state.rev = next;
    if (storage.durable === false) return { ...result('temporary'), text };
    state.savedAt = simulatedAtMs;
    return { ...result('ok'), text };
  } catch {
    return result('failed');
  }
}

/** Atalho: true só quando a gravação foi confirmada. */
export const save = (storage, state, simulatedAtMs) => saveGame(storage, state, simulatedAtMs).status === 'ok';

export function load(B, storage, text = readSaveText(storage)) {
  if (text == null) return null;
  const state = parseSave(B, text);
  if (!state) quarantineSave(storage, text);
  return state;
}

export function wipe(storage, { expected, B = BALANCE } = {}) {
  try {
    const previous = storage.getItem(SAVE_KEY);
    if (expected !== undefined && previous !== expected) return 'conflict';
    if (previous !== null && !parseSave(B, previous) && !quarantineSave(storage, previous)) return 'failed';
    if (storage.getItem(SAVE_KEY) !== previous) return 'conflict';
    storage.removeItem(SAVE_KEY);
    return storage.getItem(SAVE_KEY) === null ? 'ok' : 'failed';
  } catch { return 'failed'; }
}
