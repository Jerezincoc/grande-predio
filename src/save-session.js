import { SAVE_KEY, load, parseSave, quarantineSave, readSaveText, saveGame, wipe } from './core/save.js';

export function saveSession(B, storage, events, onConflict) {
  let expected = readSaveText(storage) ?? null;
  const initial = load(B, storage, expected);
  let conflict = false;

  function report(status) {
    if (status === 'conflict' && !conflict) {
      conflict = true;
      onConflict();
    }
    return status;
  }

  if (storage.durable !== false) {
    events.addEventListener('storage', (e) => {
      if (e.storageArea !== storage || (e.key !== SAVE_KEY && e.key !== null)) return;
      const current = readSaveText(storage);
      if (current !== undefined && current !== expected) report('conflict');
    });
  }

  function persist(state, time) {
    if (conflict) return 'conflict';
    const result = saveGame(storage, state, time, { expected, B });
    if (result.text !== undefined) expected = result.text;
    return report(result.status);
  }

  return {
    initial,
    persist,
    get conflict() { return conflict; },
    importSave(text, time, rev, accept = () => true) {
      const state = parseSave(B, text);
      if (!state) {
        quarantineSave(storage, text);
        return { status: 'invalid' };
      }
      if (!accept()) return { status: 'cancelled' };
      state.rev = rev;
      state.savedAt = 0;
      return { status: persist(state, time), state };
    },
    wipe() {
      if (conflict) return 'conflict';
      const status = wipe(storage, { expected, B });
      if (status === 'ok') expected = null;
      return report(status);
    },
  };
}
