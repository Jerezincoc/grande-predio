import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, it, vi } from 'vitest';
import { registerPwa } from '../src/pwa.js';

it.each([false, true])('avisa quando um novo worker assume e aguarda o clique (já controlado: %s)', async (controlled) => {
  const serviceWorker = Object.assign(new EventTarget(), { controller: controlled ? {} : null, register: vi.fn().mockResolvedValue({}) });
  const button = new EventTarget();
  const notice = { hidden: true, querySelector: () => button };
  const reload = vi.fn();
  const saveBeforeReload = vi.fn();
  await registerPwa(serviceWorker, './sw.js', notice, reload, saveBeforeReload);
  expect(serviceWorker.register).toHaveBeenCalledWith('./sw.js');
  const takeControl = () => {
    serviceWorker.controller = {};
    serviceWorker.dispatchEvent(new Event('controllerchange'));
  };
  if (!controlled) {
    takeControl();
    expect(notice.hidden).toBe(true);
  }
  takeControl();
  expect(notice.hidden).toBe(false);
  expect(reload).not.toHaveBeenCalled();
  expect(saveBeforeReload).not.toHaveBeenCalled();
  button.dispatchEvent(new Event('click'));
  expect(reload).toHaveBeenCalledOnce();
  expect(saveBeforeReload).toHaveBeenCalledBefore(reload);
});

it('prepara o cache novo antes de assumir e serve a navegação desse cache', async () => {
  const handlers = {};
  const request = { method: 'GET', url: 'https://example.test/jogo/?speed=2', mode: 'navigate' };
  const cache = { addAll: vi.fn().mockResolvedValue(), match: vi.fn().mockResolvedValue('página nova') };
  const caches = { open: vi.fn().mockResolvedValue(cache), keys: async () => ['grande-predio-antigo', 'grande-predio-novo', 'outro'], delete: vi.fn().mockResolvedValue(true) };
  const self = { addEventListener: (type, handler) => { handlers[type] = handler; }, skipWaiting: vi.fn(), clients: { claim: vi.fn() } };
  const source = readFileSync(new URL('../pwa/sw.js', import.meta.url), 'utf8');
  runInNewContext(source.replace("'__VERSAO__'", "'novo'").replace('__ARQUIVOS__', '["./"]'), { self, caches, URL, location: new URL(request.url) });
  const run = (name, event) => new Promise((resolve) => handlers[name]({ waitUntil: resolve, respondWith: resolve, ...event }));
  await run('install');
  expect(cache.addAll).toHaveBeenCalledWith(['./']);
  expect(cache.addAll).toHaveBeenCalledBefore(self.skipWaiting);
  await run('activate');
  expect(caches.delete).toHaveBeenCalledExactlyOnceWith('grande-predio-antigo');
  expect(caches.delete).toHaveBeenCalledBefore(self.clients.claim);
  expect(await run('fetch', { request })).toBe('página nova');
  expect(caches.open).toHaveBeenLastCalledWith('grande-predio-novo');
  expect(cache.match).toHaveBeenCalledWith(request, { ignoreSearch: true });
});
