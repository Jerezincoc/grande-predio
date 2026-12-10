// Simula a fila por store e só publica as mudanças quando a transação termina.
export function fakeIndexedDB() {
  let records = new Map();
  let queue = Promise.resolve();
  let created = false;
  let fail = false;
  const channels = new Map();

  const db = {
    createObjectStore() { created = true; },
    close() {},
    transaction() {
      const tx = { objectStore: () => store, abort() { aborted = true; } };
      let aborted = false;
      const requests = [];
      let pending;

      function request(run) {
        const req = {};
        requests.push(() => { req.result = run(); req.onsuccess(); });
        return req;
      }

      const store = {
        get: (key) => request(() => pending.get(key)),
        put(value, key) { requests.push(() => pending.set(key, value)); },
        delete(key) { requests.push(() => pending.delete(key)); },
        openCursor() {
          const req = {};
          let entries;
          const next = () => {
            entries ??= pending.entries();
            const entry = entries.next().value;
            req.result = entry && { key: entry[0], value: entry[1], continue: () => requests.push(next) };
            req.onsuccess();
          };
          requests.push(next);
          return req;
        },
      };

      queue = queue.then(() => {
        pending = new Map(records);
        while (requests.length && !aborted) requests.shift()();
        if (fail || aborted) {
          fail = false;
          tx.error = new Error('Transação abortada');
          tx.onabort();
        } else {
          records = pending;
          tx.oncomplete();
        }
      });
      return tx;
    },
  };

  const browser = {
    indexedDB: {
      open() {
        const request = { result: db };
        queueMicrotask(() => {
          if (!created) request.onupgradeneeded();
          request.onsuccess();
        });
        return request;
      },
    },
    BroadcastChannel: class {
      constructor(name) {
        if (!channels.has(name)) channels.set(name, []);
        this.peers = channels.get(name);
        this.peers.push(this);
      }
      postMessage(data) {
        for (const peer of this.peers) {
          if (peer !== this) queueMicrotask(() => peer.onmessage?.({ data }));
        }
      }
    },
  };
  return { browser, abortNext() { fail = true; } };
}
