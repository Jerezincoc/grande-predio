// Trilha e ambiente: agenda um compasso por vez, com antecedência curta, a partir da partitura.
// A fase do dia só muda no próximo compasso, então a troca é sempre no tempo.
import { engine } from './engine.js';
import { noise, tone } from './instruments.js';
import { mtof } from './rng.js';
import { PHASES, buildBar, stepSeconds, swingDelay } from './score.js';

const AHEAD = 0.4; // segundos agendados à frente
let phase = 'dia', bar = 0, nextT = 0, timer = 0;

function note(ev, t, P, name) {
  const { ctx, bus, settings } = engine;
  const lite = settings.lite, d = bus.music, f = mtof(ev.midi ?? 60), v = ev.vel;
  const sec = ev.len * stepSeconds(name);
  switch (ev.inst) {
    case 'bass': tone(ctx, d, t, { wave: 'tri', f: f / 1, dur: sec * 0.9, vol: 0.2 * v, lp: 700, r: 0.1 }); break;
    case 'arp':
      if (name === 'dia') tone(ctx, d, t, { wave: 'p25', f, dur: sec, vol: 0.07 * v, lp: 2600, r: 0.12 });
      else if (name === 'entardecer') tone(ctx, d, t, { wave: 'sine', f, dur: sec * 1.5, vol: 0.11 * v, r: 0.25 });
      else tone(ctx, d, t, { wave: 'sine', f, dur: sec * 1.2, vol: 0.09 * v, a: 0.01, r: 0.4 });
      break;
    case 'pad':
      if (!lite) tone(ctx, d, t, { wave: 'tri', f, dur: sec * 0.9, vol: 0.035 * v, a: 0.4, r: 0.6, lp: 900, vib: [4.5, 6] });
      break;
    case 'lead':
      if (P.lead === 'pulse') tone(ctx, d, t, { wave: 'p12', f, dur: sec * 0.8, vol: 0.07 * v, lp: 3200, vib: [5, 8], r: 0.1 });
      else if (P.lead === 'epiano') {
        tone(ctx, d, t, { wave: 'sine', f, dur: sec, vol: 0.12 * v, r: 0.35 });
        tone(ctx, d, t, { wave: 'sine', f: f * 2, dur: 0.12, vol: 0.03 * v, r: 0.1 });
      } else { // sino de caixinha de música
        tone(ctx, d, t, { wave: 'sine', f, dur: 0.08, vol: 0.12 * v, r: 0.9 });
        tone(ctx, d, t, { wave: 'sine', f: f * 2.76, dur: 0.02, vol: 0.025 * v, r: 0.25 });
      }
      break;
    case 'kick': tone(ctx, d, t, { wave: 'sine', f: 130, slide: 42, dur: 0.12, vol: 0.34 * v, r: 0.05 }); break;
    case 'snare': if (!lite) noise(ctx, d, t, { bp: 1900, q: 0.7, dur: 0.07, vol: 0.09 * v, r: 0.06 }); break;
    case 'hat': if (!lite) noise(ctx, d, t, { hp: 7500, dur: 0.015, vol: 0.05 * v, r: 0.02 }); break;
  }
}

// ambiente: de dia a cidade e uns passarinhos; de noite grilos e um carro distante
function ambient(t, secBar, name) {
  const { ctx, bus, settings } = engine;
  if (settings.lite) return;
  const r = Math.random();
  if (name !== 'noite' && r < 0.45) { // piu
    const f = 2400 + Math.random() * 900, at = t + Math.random() * secBar * 0.7;
    for (let i = 0; i < 2 + Math.floor(Math.random() * 3); i++)
      tone(ctx, bus.amb, at + i * 0.09, { wave: 'sine', f, slide: f * 1.35, dur: 0.06, vol: 0.05, r: 0.03 });
  } else if (name === 'noite' && r < 0.7) { // grilo: seno agudo ligado e desligado rápido
    const at = t + Math.random() * secBar * 0.6;
    for (let i = 0; i < 6; i++) tone(ctx, bus.amb, at + i * 0.045, { wave: 'sine', f: 4300, dur: 0.02, vol: 0.035, r: 0.01 });
  } else if (r > 0.88) { // carro passando ao longe
    noise(ctx, bus.amb, t, { lp: 380, dur: secBar * 0.6, vol: 0.08, a: secBar * 0.25, r: secBar * 0.25 });
  }
}

function scheduleBar(name, b, t) {
  const P = PHASES[name], s = stepSeconds(name);
  for (const ev of buildBar(name, b)) note(ev, t + ev.step * s + swingDelay(name, ev.step), P, name);
  ambient(t, 16 * s, name);
  return t + 16 * s;
}

function pump() {
  const { ctx } = engine;
  if (!ctx) return;
  for (let guard = 0; nextT < ctx.currentTime + AHEAD && guard < 4; guard++) nextT = scheduleBar(phase, bar++, nextT);
}

/** Agenda `n` compassos de uma vez (render offline: conferência, WAV e testes). Devolve a duração. */
export function renderBars(name, n, t0 = 0) {
  let t = t0;
  for (let b = 0; b < n; b++) t = scheduleBar(name, b, t);
  return t - t0;
}

export function startMusic(initialPhase = phase) {
  if (timer || !engine.ctx) return;
  phase = initialPhase;
  nextT = engine.ctx.currentTime + 0.15;
  timer = setInterval(pump, 100);
}
export function stopMusic() { clearInterval(timer); timer = 0; }
export function setPhase(p) { if (PHASES[p]) phase = p; }
export const currentPhase = () => phase;
/** Para a página de conferência: reinicia o loop do início. */
export function restartMusic(p) { bar = 0; if (p) phase = p; if (engine.ctx) nextT = engine.ctx.currentTime + 0.1; }
