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
  if (raw.version === 5) raw = { ...raw, rev: 0, version: 6 }; // v6: revisão do save (detecta gravação de outra aba)
  if (raw.version === 6) raw = { ...raw, version: 7 }; // v7: gemas, compras e missões (os campos novos nascem de createState)
  if (raw.version === 7) raw = { ...raw, basements: [], version: 8 }; // v8: subsolos
  if (raw.version !== SAVE_VERSION) return null; // versão futura ou desconhecida: recomeça
  // Quando o jogo estabilizar, migrações de versão para versão entram aqui.
  const base = createState(B);
  const ok =
    Array.isArray(raw.floors) && raw.floors.length > 0 && Array.isArray(raw.jobs) &&
    Number.isFinite(raw.money) && Number.isFinite(raw.time);
  if (!ok) return null;
  return { ...base, ...raw, stats: { ...base.stats, ...raw.stats }, shop: { ...base.shop, ...raw.shop }, basements: Array.isArray(raw.basements) ? raw.basements : [], missions: { ...base.missions, ...raw.missions }, resident: { ...base.resident, ...raw.resident }, tutorial: { ...base.tutorial, ...raw.tutorial }, version: SAVE_VERSION };
}

/** Revisão gravada no armazenamento (0 se não há save ou ele não tem revisão). */
export function storedRev(storage) {
  try {
    const text = storage.getItem(SAVE_KEY);
    const rev = text ? JSON.parse(text)?.rev : 0;
    return Number.isFinite(rev) ? rev : 0;
  } catch { return 0; }
}

/**
 * Grava a partida e CONFIRMA lendo de volta. `storage` é qualquer objeto com getItem/setItem/removeItem
 * (localStorage no navegador). `simulatedAtMs` é a data (relógio real, ms) até onde o estado foi de fato
 * simulado: é daí que o tempo offline vai contar, e não do instante em que gravamos.
 * Devolve { status, savedAt }:
 *  - 'ok'        gravou e a leitura de volta confere;
 *  - 'temporary' o navegador só tem memória (vale enquanto a aba estiver aberta);
 *  - 'failed'    cota cheia, modo privado ou escrita recusada (o estado em memória fica intacto);
 *  - 'conflict'  outra aba gravou uma revisão mais nova: esta aba NÃO sobrescreve.
 * `state.savedAt` e `state.rev` só mudam quando a gravação é confirmada.
 */
export function saveGame(storage, state, simulatedAtMs) {
  const rev = state.rev ?? 0;
  if (storedRev(storage) > rev) return { status: 'conflict', savedAt: state.savedAt };
  const next = rev + 1;
  const text = JSON.stringify({ ...state, rev: next, savedAt: simulatedAtMs });
  try {
    storage.setItem(SAVE_KEY, text);
    if (storage.getItem(SAVE_KEY) !== text) return { status: 'failed', savedAt: state.savedAt };
  } catch {
    return { status: 'failed', savedAt: state.savedAt }; // cota cheia ou modo privado: o jogo segue, só não grava
  }
  if (storage.durable === false) return { status: 'temporary', savedAt: state.savedAt };
  state.rev = next;
  state.savedAt = simulatedAtMs;
  return { status: 'ok', savedAt: simulatedAtMs };
}

/** Atalho: true só quando a gravação foi confirmada. */
export const save = (storage, state, simulatedAtMs) => saveGame(storage, state, simulatedAtMs).status === 'ok';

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
