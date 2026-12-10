export function registerPwa(serviceWorker, url, notice, reload, saveBeforeReload) {
  let hadController = Boolean(serviceWorker.controller);
  serviceWorker.addEventListener('controllerchange', () => {
    if (!serviceWorker.controller) return;
    if (hadController) notice.hidden = false;
    hadController = true;
  });
  notice.querySelector('button').addEventListener('click', () => {
    saveBeforeReload();
    reload();
  });
  return serviceWorker.register(url).catch(() => {});
}
