/**
 * localStorage, ou uma cópia em memória quando o navegador o bloqueia (cookies desligados, alguns modos
 * privados, iframe): a cópia traz `durable: false` (nada sobrevive ao fechar a aba); nesses casos até tocar em `window.localStorage` lança SecurityError. O jogo roda
 * normalmente, só não grava entre sessões.
 */
export function safeStorage() {
  try {
    const s = window.localStorage;
    const k = '__teste__';
    s.setItem(k, '1');
    s.removeItem(k);
    return s;
  } catch {
    const m = new Map();
    return {
      durable: false,
      get length() { return m.size; },
      key: (i) => [...m.keys()][i] ?? null,
      getItem: (k) => m.get(k) ?? null,
      setItem: (k, v) => void m.set(k, String(v)),
      removeItem: (k) => void m.delete(k),
    };
  }
}
