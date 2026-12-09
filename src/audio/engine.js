// Motor de áudio: um AudioContext só, três barras (música, efeitos, ambiente) e um compressor.
// Regras de celular: o contexto só nasce depois do primeiro toque (autoplay), é suspenso quando a
// aba some (bateria) e existe um modo econômico (menos vozes, sem ambiente nem eco).
const KEY = 'gp.audio.v1';
const DEFAULTS = { muted: false, music: 0.7, sfx: 0.9, lite: false };

export const engine = {
  ctx: null, master: null, bus: {}, settings: { ...DEFAULTS }, voices: 0,
  storage: null, listeners: new Set(),
};

export const onChange = (fn) => (engine.listeners.add(fn), () => engine.listeners.delete(fn));
const notify = () => engine.listeners.forEach((f) => f(engine.settings));

/** Modo econômico por padrão em aparelhos fracos ou com economia de dados. */
const autoLite = () =>
  typeof navigator !== 'undefined' &&
  ((navigator.connection && navigator.connection.saveData) || (navigator.hardwareConcurrency || 8) <= 2);

export function loadSettings(storage) {
  engine.storage = storage;
  try { Object.assign(engine.settings, DEFAULTS, { lite: autoLite() }, JSON.parse(storage?.getItem(KEY) ?? '{}')); }
  catch { Object.assign(engine.settings, DEFAULTS); }
  return engine.settings;
}

export function setSetting(k, v) {
  engine.settings[k] = v;
  try { engine.storage?.setItem(KEY, JSON.stringify(engine.settings)); } catch { /* sem armazenamento */ }
  applyGains();
  notify();
}

function applyGains() {
  const { ctx, master, bus, settings: s } = engine;
  if (!ctx) return;
  const t = ctx.currentTime;
  master.gain.setTargetAtTime(s.muted ? 0 : 0.85, t, 0.05); // fade curto: sem estalo ao silenciar
  bus.music.gain.setTargetAtTime(0.5 * s.music, t, 0.05);
  bus.sfx.gain.setTargetAtTime(0.9 * s.sfx, t, 0.05);
  bus.amb.gain.setTargetAtTime(s.lite ? 0 : 0.3 * s.music, t, 0.05);
}

/** Cria o contexto. Chamar só dentro de um gesto do usuário (toque, clique ou tecla). */
export function unlock(AC = globalThis.AudioContext || globalThis.webkitAudioContext) {
  if (engine.ctx) { if (engine.ctx.state !== 'running' && !engine.settings.muted) engine.ctx.resume(); return engine.ctx; }
  if (!AC) return null;
  const ctx = new AC({ latencyHint: 'interactive' });
  const master = ctx.createGain();
  const comp = ctx.createDynamicsCompressor(); // cola a mistura e evita estouro quando soam muitas moedas
  comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.005; comp.release.value = 0.2;
  master.connect(comp).connect(ctx.destination);
  const mk = () => { const g = ctx.createGain(); g.connect(master); return g; };
  Object.assign(engine, { ctx, master, bus: { music: mk(), sfx: mk(), amb: mk() } });
  applyGains();
  // trick do iOS: um sopro de silêncio dentro do gesto destrava a saída de som
  const b = ctx.createBuffer(1, 1, 22050), src = ctx.createBufferSource();
  src.buffer = b; src.connect(ctx.destination); src.start(0);
  ctx.resume();
  engine.onReady?.(ctx);
  return ctx;
}

export const running = () => !!engine.ctx && engine.ctx.state === 'running' && !engine.settings.muted;
export const maxVoices = () => (engine.offline ? Infinity : engine.settings.lite ? 10 : 28); // offline: render inteiro de uma vez

/** Aba escondida: suspende (bateria). Aba de volta: retoma, se não estiver mudo. */
export function bindLifecycle(doc = document) {
  doc.addEventListener('visibilitychange', () => {
    if (!engine.ctx) return;
    if (doc.hidden) engine.ctx.suspend();
    else if (!engine.settings.muted) engine.ctx.resume();
  });
}

/** Silencia ou liga. Mudo também suspende o contexto para não gastar bateria. */
export function setMuted(m) {
  setSetting('muted', m);
  if (!engine.ctx) return;
  if (m) setTimeout(() => engine.settings.muted && engine.ctx.suspend(), 150);
  else engine.ctx.resume();
}
