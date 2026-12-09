// Preferências do aparelho (acessibilidade). Ficam fora do save: apagar o progresso não as apaga.
export const PREFS_KEY = 'grande-predio:prefs';
export const DEFAULT_PREFS = { reduceMotion: null, bigText: false };

/** `reduceMotion: null` = seguir o sistema (prefers-reduced-motion) até a pessoa escolher. */
export function loadPrefs(storage) {
  try {
    const raw = JSON.parse(storage.getItem(PREFS_KEY) ?? 'null');
    if (!raw || typeof raw !== 'object') return { ...DEFAULT_PREFS };
    return {
      reduceMotion: typeof raw.reduceMotion === 'boolean' ? raw.reduceMotion : null,
      bigText: raw.bigText === true,
    };
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(storage, prefs) {
  try { storage.setItem(PREFS_KEY, JSON.stringify(prefs)); return true; } catch { return false; }
}

export const motionReduced = (prefs, systemWantsReduced) => prefs.reduceMotion ?? systemWantsReduced;
