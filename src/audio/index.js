// API pública do áudio. O jogo só fala com este arquivo.
import { bindLifecycle, engine, loadSettings, onChange, running, setMuted, setSetting, unlock } from './engine.js';
import { restartMusic, setPhase, startMusic, stopMusic } from './music.js';
import { CATALOG, play, roomSound } from './sfx.js';

export { engine, onChange, play, roomSound, setMuted, setSetting, CATALOG, restartMusic };

/** Prepara o áudio: o contexto só nasce no primeiro gesto do jogador. */
export function initAudio({ storage, target = document, getPhase = () => 'dia' } = {}) {
  loadSettings(storage);
  bindLifecycle(target);
  engine.onReady = () => startMusic(getPhase());
  const gesture = () => {
    unlock();
    if (engine.ctx && engine.ctx.state === 'running') {
      ['pointerdown', 'keydown', 'touchend'].forEach((e) => target.removeEventListener(e, gesture, true));
    }
  };
  ['pointerdown', 'keydown', 'touchend'].forEach((e) => target.addEventListener(e, gesture, true));
}

/** Muda a trilha para a fase do dia; toca o sino da virada se `chime`. */
export function changePhase(phase, chime = true) {
  setPhase(phase);
  if (chime) play('turno.' + phase);
}

/** Abaixa a música por um instante para o efeito importante aparecer (mixagem). */
export function duck(depth = 0.45, secs = 0.5) {
  if (!running()) return;
  const g = engine.bus.music.gain, t = engine.ctx.currentTime, base = 0.5 * engine.settings.music;
  g.cancelScheduledValues(t);
  g.setTargetAtTime(base * depth, t, 0.03);
  g.setTargetAtTime(base, t + secs, 0.25);
}
export { stopMusic };
