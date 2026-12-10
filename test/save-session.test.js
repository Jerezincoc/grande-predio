import { describe, expect, it, vi } from 'vitest';
import { SAVE_KEY, load, quarantinedSaves } from '../src/core/save.js';
import { SAVE_VERSION } from '../src/core/state.js';
import { saveSession } from '../src/save-session.js';
import { B, memStorage, newState } from './helpers.js';

describe('sessão de save no navegador', () => {
  it('avisa pelo evento storage e bloqueia gravações mesmo com revisão igual', () => {
    const storage = memStorage();
    const window = new EventTarget();
    const onConflict = vi.fn();
    const session = saveSession(B, storage, window, onConflict);
    const state = newState();
    expect(session.persist(state, 100)).toBe('ok');
    storage.setItem(SAVE_KEY, JSON.stringify({ ...state, money: 42 }));
    const notify = (key) => window.dispatchEvent(Object.assign(new Event('storage'), { key, storageArea: storage }));
    notify('grande-predio:prefs');
    expect(onConflict).not.toHaveBeenCalled();
    notify(SAVE_KEY);
    expect(onConflict).toHaveBeenCalledOnce();
    expect(session.conflict).toBe(true);
    expect(session.persist(state, 200)).toBe('conflict');
    expect(session.wipe()).toBe('conflict');
    expect(load(B, storage).money).toBe(42);
  });

  it('detecta remoção de outra aba mesmo que o evento não chegue', () => {
    const storage = memStorage();
    const onConflict = vi.fn();
    const session = saveSession(B, storage, new EventTarget(), onConflict);
    const state = newState();
    expect(session.persist(state, 100)).toBe('ok');
    storage.removeItem(SAVE_KEY);
    expect(session.persist(state, 200)).toBe('conflict');
    expect(onConflict).toHaveBeenCalledOnce();
    expect(storage.getItem(SAVE_KEY)).toBeNull();
  });

  it('migra, sanitiza e salva o arquivo importado usando a revisão da partida local', () => {
    const storage = memStorage();
    const session = saveSession(B, storage, new EventTarget(), vi.fn());
    const local = newState();
    session.persist(local, 100);
    const text = JSON.stringify({ ...newState(), version: 5, rev: 900, money: -50, floors: [{}], savedAt: 25, tutorial: { step: -1 } });
    const imported = session.importSave(text, 200, local.rev);
    expect(imported.status).toBe('ok');
    expect(imported.state).toMatchObject({ version: SAVE_VERSION, money: 0, floors: [{ rooms: [] }], rev: 2, savedAt: 200, tutorial: { step: 0 } });
    expect(load(B, storage)).toEqual(imported.state);
  });

  it('preserva o arquivo inválido e deixa o progresso ativo intacto', () => {
    const storage = memStorage();
    const session = saveSession(B, storage, new EventTarget(), vi.fn());
    const local = newState();
    session.persist(local, 100);
    const previous = storage.getItem(SAVE_KEY);
    for (const text of ['{lixo', '{"version":99}', '{"version":2,"floors":[null]}']) {
      expect(session.importSave(text, 200, local.rev).status).toBe('invalid');
      expect(quarantinedSaves(B, storage)).toContain(text);
      expect(storage.getItem(SAVE_KEY)).toBe(previous);
    }
  });
});
