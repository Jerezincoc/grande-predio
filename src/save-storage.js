import { QUARANTINE_KEY, SAVE_KEY } from './core/save.js';

const STORE = 'save';
const WIPED = `${SAVE_KEY}-apagado`;
const isSaveKey = (key) => key === SAVE_KEY || key === `${SAVE_KEY}-backup` || key?.startsWith(`${QUARANTINE_KEY}:`);

function openDatabase(browser) {
  return new Promise((resolve, reject) => {
    const request = browser.indexedDB.open('grande-predio', 1);
    let blocked = false;
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => blocked ? request.result.close() : resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => { blocked = true; reject(); };
  });
}

function transact(db, mode, run) {
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    let result;
    tx.oncomplete = () => resolve(result);
    tx.onabort = () => reject(tx.error);
    run(tx.objectStore(STORE), (value) => { result = value; }, () => tx.abort());
  });
}

function hydrate(db, local) {
  return transact(db, 'readwrite', (store, done, abort) => {
    const cache = new Map();
    const request = store.openCursor();
    let active;
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        if (cursor.key === SAVE_KEY) active = cursor.value;
        else cache.set(cursor.key, cursor.value);
        cursor.continue();
        return;
      }
      try {
        let mirror = local.getItem(SAVE_KEY);
        // Uma gravação no fallback ou ao fechar a aba pode chegar só ao espelho.
        // O último espelho conhecido distingue uma alteração feita no fallback de uma cópia antiga.
        const fromLocal = mirror !== null || local.getItem(WIPED) !== null;
        if (fromLocal && (!active || mirror !== active.mirror)) {
          active = { value: mirror, mirror };
          store.put(active, SAVE_KEY);
        } else if (active && local.durable !== false && mirror !== active.value) {
          // O valor já estava confirmado no IndexedDB e pode repor o espelho.
          try {
            if (writeMirror(local, SAVE_KEY, active.value)) {
              mirror = active.value;
              active = { ...active, mirror };
              store.put(active, SAVE_KEY);
            }
          } catch { /* a falta de espelho não invalida a cópia confirmada */ }
        }
        for (let i = 0; i < local.length; i++) {
          const key = local.key(i);
          if (key === SAVE_KEY || !isSaveKey(key) || cache.has(key)) continue;
          const value = local.getItem(key);
          if (value === null) continue;
          cache.set(key, value);
          store.put(value, key);
        }
        if (active) cache.set(SAVE_KEY, active.value);
        done({ cache, mirror, active });
      } catch {
        // A migração incompleta deve ser revertida junto com a transação.
        abort();
      }
    };
  });
}

function writeMirror(local, key, value) {
  if (value === null) {
    // Distingue apagar o progresso no fallback de um espelho ausente.
    if (key === SAVE_KEY && local.durable !== false) local.setItem(WIPED, '1');
    local.removeItem(key);
  } else {
    local.setItem(key, value);
  }
  return local.getItem(key) === value;
}

/** Hidrata antes do jogo iniciar. Depois disso a API do storage é síncrona. */
export async function openSaveStorage(local, browser, onSaveError = () => {}) {
  let db, hydrated;
  try {
    // IndexedDB que nunca responde não pode impedir o jogo de abrir: passou do prazo, cai para o localStorage.
    const limite = new Promise((_, reject) => setTimeout(() => reject(new Error('IndexedDB demorou')), 4000));
    const opening = openDatabase(browser).then((d) => { db = d; return hydrate(d, local); });
    opening.catch(() => {}); // evita rejeição solta se o prazo vencer primeiro
    hydrated = await Promise.race([opening, limite]);
  } catch {
    db?.close();
    db = null;
  }

  const cache = hydrated?.cache ?? new Map();
  let mirror = hydrated?.mirror ?? null;
  let committed = hydrated?.active?.value ?? null;
  let queue = Promise.resolve();
  let channel;
  let notify = () => {};
  let conflict = false;

  if (db) {
    db.onversionchange = () => db?.close();
    try { channel = new browser.BroadcastChannel(SAVE_KEY); } catch { /* evento storage ainda funciona */ }
    if (local.durable !== false) {
      try {
        for (const [key, value] of cache) {
          if (key !== SAVE_KEY && local.getItem(key) === null) writeMirror(local, key, value);
        }
      } catch { /* o IndexedDB já tem a cópia confirmada */ }
    }
  }

  function getItem(key) {
    if (key !== SAVE_KEY && cache.has(key)) return cache.get(key);
    try {
      const value = local.getItem(key);
      if (key === SAVE_KEY && hydrated && value === mirror && cache.has(key)) return cache.get(key);
      return value;
    } catch (error) {
      if (!hydrated) throw error;
      return cache.get(key) ?? null;
    }
  }

  function reportConflict(value) {
    conflict = true;
    notify(value);
  }

  function enqueue(key, value, mirrored) {
    const active = key === SAVE_KEY;
    queue = queue.then(async () => {
      if (active && conflict) return;
      if (db) {
        try {
          const current = await transact(db, 'readwrite', (store, done) => {
            if (!active) {
              if (value === null) store.delete(key);
              else store.put(value, key);
              return;
            }
            const request = store.get(key);
            request.onsuccess = () => {
              const previous = request.result?.value ?? null;
              if (previous !== committed && previous !== value) {
                done({ previous });
                return;
              }
              store.put({ value, mirror: mirrored ? value : request.result?.mirror ?? null }, key);
            };
          });
          if (current) {
            // Outra abertura pode ter hidratado a última escrita desta mesma fila.
            if (current.previous === cache.get(key)) {
              committed = current.previous;
              return;
            }
            // Desfaz apenas o espelho desta aba quando a transação encontrou outro save.
            try {
              if (local.durable !== false && local.getItem(key) === mirror && mirror === cache.get(key)) {
                writeMirror(local, key, current.previous);
              }
            } catch { /* o IndexedDB mantém o original */ }
            reportConflict(current.previous);
            return;
          }
          if (active) {
            committed = value;
            try { channel?.postMessage(null); } catch { /* evento storage ainda funciona */ }
          }
          return;
        } catch {
          db.close();
          db = null;
        }
      }
      if (active && !mirrored) onSaveError();
    });
  }

  if (channel) channel.onmessage = async () => {
    await queue;
    if (!db || conflict) return;
    let current;
    try {
      current = await transact(db, 'readonly', (store, done) => {
        const request = store.get(SAVE_KEY);
        request.onsuccess = () => done(request.result?.value ?? null);
      });
    } catch { return; }
    if (current !== committed && current !== cache.get(SAVE_KEY)) reportConflict(current);
  };

  function write(key, value) {
    let mirrored = false;
    try {
      mirrored = writeMirror(local, key, value);
      if (!mirrored) throw new Error('O espelho não confirmou a gravação');
      if (key === SAVE_KEY) mirror = value;
    } catch (error) {
      if (!db) throw error;
    }
    if (db || hydrated) cache.set(key, value);
    if (db) enqueue(key, value, mirrored && local.durable !== false);
  }

  function keys() {
    const found = new Set(cache.keys());
    try {
      for (let i = 0; i < local.length; i++) {
        const key = local.key(i);
        if (isSaveKey(key)) found.add(key);
      }
    } catch { /* a quarentena confirmada continua acessível pelo cache */ }
    return [...found].filter((key) => getItem(key) !== null);
  }

  return {
    get durable() { return Boolean(db) || local.durable !== false; },
    get length() { return keys().length; },
    key: (i) => keys()[i] ?? null,
    getItem,
    setItem: (key, value) => write(key, String(value)),
    removeItem: (key) => write(key, null),
    flush: () => queue,
    watchSave(events, listener) {
      notify = listener;
      if (local.durable !== false) events.addEventListener('storage', (e) => {
        if (e.storageArea === local && (e.key === SAVE_KEY || e.key === null)) listener(getItem(SAVE_KEY));
      });
    },
  };
}
