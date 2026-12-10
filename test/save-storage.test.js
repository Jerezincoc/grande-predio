import { describe, expect, it, vi } from 'vitest';
import { QUARANTINE_KEY, SAVE_KEY, load, quarantinedSaves } from '../src/core/save.js';
import { saveSession } from '../src/save-session.js';
import { openSaveStorage } from '../src/save-storage.js';
import { B, memStorage, newState } from './helpers.js';
import { fakeIndexedDB } from './helpers/indexeddb.js';

const start = (storage, onConflict = vi.fn(), events = new EventTarget()) => saveSession(B, storage, events, onConflict);
const memoryOnly = () => Object.assign(memStorage(), { durable: false });

describe('armazenamento do save no IndexedDB', () => {
  it('migra o texto do localStorage e hidrata de novo sem depender do espelho', async () => {
    const { browser } = fakeIndexedDB();
    const local = memStorage();
    const text = JSON.stringify(newState({ money: 42, savedAt: 100 }));
    local.setItem(SAVE_KEY, text);
    local.setItem('outro-app', 'ignorar');

    const first = await openSaveStorage(local, browser);
    expect(first.getItem(SAVE_KEY)).toBe(text);
    expect(local.getItem(SAVE_KEY)).toBe(text);
    expect(first.length).toBe(1);

    const emptyLocal = memStorage();
    const reopened = await openSaveStorage(emptyLocal, browser);
    expect(start(reopened).initial).toMatchObject({ money: 42, savedAt: 100 });
    expect(emptyLocal.getItem(SAVE_KEY)).toBe(text);
  });

  it('continua gravando no localStorage sem IndexedDB e não ressuscita um save apagado no fallback', async () => {
    const { browser } = fakeIndexedDB();
    const local = memStorage();
    const withoutDB = { get indexedDB() { throw new Error('SecurityError'); } };
    const fallback = await openSaveStorage(local, withoutDB);
    expect(start(fallback).persist(newState({ money: 42 }), 100)).toBe('ok');
    expect(load(B, local).money).toBe(42);
    expect((await openSaveStorage(local, browser)).getItem(SAVE_KEY)).toBe(local.getItem(SAVE_KEY));
    expect(start(fallback).wipe()).toBe('ok');
    expect((await openSaveStorage(local, browser)).getItem(SAVE_KEY)).toBeNull();
    expect((await openSaveStorage(memoryOnly(), browser)).getItem(SAVE_KEY)).toBeNull();
  });

  it('preserva o localStorage quando a migração aborta e tenta migrar no próximo boot', async () => {
    const { browser, abortNext } = fakeIndexedDB();
    const local = memStorage();
    const text = JSON.stringify(newState({ money: 42 }));
    local.setItem(SAVE_KEY, text);
    abortNext();
    expect((await openSaveStorage(local, browser)).getItem(SAVE_KEY)).toBe(text);
    expect(local.getItem(SAVE_KEY)).toBe(text);
    expect((await openSaveStorage(memoryOnly(), browser)).getItem(SAVE_KEY)).toBeNull();
    await openSaveStorage(local, browser);
    expect((await openSaveStorage(memoryOnly(), browser)).getItem(SAVE_KEY)).toBe(text);
  });

  it('mantém o espelho e recupera a gravação quando a transação aborta', async () => {
    const { browser, abortNext } = fakeIndexedDB();
    const local = memStorage();
    const initial = newState({ money: 42 });
    const storage = await openSaveStorage(local, browser);
    const session = start(storage);
    expect(session.persist(initial, 100)).toBe('ok');
    await storage.flush();
    abortNext();
    initial.money = 50;
    expect(session.persist(initial, 200)).toBe('ok');
    await storage.flush();
    expect(load(B, local)).toMatchObject({ money: 50, rev: 2 });
    expect(load(B, await openSaveStorage(memoryOnly(), browser)).money).toBe(42);
    expect(load(B, await openSaveStorage(local, browser)).money).toBe(50);
    expect(load(B, await openSaveStorage(memoryOnly(), browser)).money).toBe(50);
  });

  it('avisa se a transação aborta e o espelho só existe em memória', async () => {
    const { browser, abortNext } = fakeIndexedDB();
    const onSaveError = vi.fn();
    const storage = await openSaveStorage(memoryOnly(), browser, onSaveError);
    const session = start(storage);
    const state = newState();
    abortNext();
    session.persist(state, 100);
    await storage.flush();
    expect(onSaveError).toHaveBeenCalledOnce();
    expect(session.persist(state, 200)).toBe('temporary');
    expect(load(B, storage).rev).toBe(2);
  });

  it('atualiza um espelho antigo após gravar e apagar usando só o IndexedDB', async () => {
    const { browser } = fakeIndexedDB();
    const local = memStorage();
    const first = await openSaveStorage(local, browser);
    start(first).persist(newState({ money: 42 }), 100);
    await first.flush();

    const onlyDB = await openSaveStorage(memoryOnly(), browser);
    const session = start(onlyDB);
    session.initial.money = 50;
    session.persist(session.initial, 200);
    await onlyDB.flush();
    expect(start(await openSaveStorage(local, browser)).initial.money).toBe(50);
    expect(load(B, local).money).toBe(50);

    expect(session.wipe()).toBe('ok');
    await onlyDB.flush();
    expect(start(await openSaveStorage(local, browser)).initial).toBeNull();
    expect(local.getItem(SAVE_KEY)).toBeNull();
  });

  it('preserva a quarentena antiga e a nova após substituir e apagar o save', async () => {
    const { browser } = fakeIndexedDB();
    const local = memStorage();
    local.setItem(`${QUARANTINE_KEY}:legado`, '{antigo');
    local.setItem(`${SAVE_KEY}-backup`, '{backup');
    local.setItem(SAVE_KEY, '{quebrado');
    const storage = await openSaveStorage(local, browser);
    const session = start(storage);
    expect(session.initial).toBeNull();
    expect(session.persist(newState(), 100)).toBe('ok');
    expect(session.wipe()).toBe('ok');
    await storage.flush();
    const reopened = await openSaveStorage(memoryOnly(), browser);
    expect(reopened.getItem(SAVE_KEY)).toBeNull();
    expect(new Set(quarantinedSaves(B, reopened))).toEqual(new Set(['{antigo', '{backup', '{quebrado']));
  });

  it('detecta alterações do espelho pelo evento storage e pela releitura', async () => {
    const { browser } = fakeIndexedDB();
    const local = memStorage();
    const storage = await openSaveStorage(local, browser);
    const events = new EventTarget();
    const onConflict = vi.fn();
    const session = start(storage, onConflict, events);
    const withoutEvent = start(await openSaveStorage(local, browser));
    const otherStorage = await openSaveStorage(local, browser);
    const other = start(otherStorage);
    expect(other.persist(newState(), 100)).toBe('ok');
    events.dispatchEvent(Object.assign(new Event('storage'), { key: SAVE_KEY, storageArea: local }));
    expect(onConflict).toHaveBeenCalledOnce();
    expect(session.persist(newState(), 200)).toBe('conflict');
    expect(withoutEvent.persist(newState(), 200)).toBe('conflict');
    await otherStorage.flush();
  });

  it('avisa uma aba que ainda não tentou gravar via BroadcastChannel', async () => {
    const { browser } = fakeIndexedDB();
    const a = await openSaveStorage(memoryOnly(), browser);
    const b = await openSaveStorage(memoryOnly(), browser);
    const onConflict = vi.fn();
    const session = start(b, onConflict);
    start(a).persist(newState(), 100);
    await a.flush();
    await vi.waitFor(() => expect(onConflict).toHaveBeenCalledOnce());
    expect(session.wipe()).toBe('conflict');
  });

  it('barra a segunda escrita concorrente no IndexedDB mesmo sem espelho durável', async () => {
    const { browser } = fakeIndexedDB();
    const a = await openSaveStorage(memoryOnly(), browser);
    const b = await openSaveStorage(memoryOnly(), browser);
    const onConflict = vi.fn();
    const sessionA = start(a);
    const sessionB = start(b, onConflict);
    sessionA.persist(newState({ money: 42 }), 100);
    sessionB.persist(newState({ money: 50 }), 100);
    await Promise.all([a.flush(), b.flush()]);
    expect(onConflict).toHaveBeenCalledOnce();
    expect(sessionB.wipe()).toBe('conflict');
    expect(load(B, await openSaveStorage(memoryOnly(), browser)).money).toBe(42);
  });
});
