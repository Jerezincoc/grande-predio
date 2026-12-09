// Vozes de chiptune/lo-fi: ondas de pulso (duty 12/25/50), triângulo, seno e ruído, com envelope.
// Tudo recebe (ctx, destino, tempo) e por isso também roda num OfflineAudioContext (testes e WAV).
import { engine, maxVoices } from './engine.js';

const pulseCache = new WeakMap();
function pulse(ctx, duty) {
  let m = pulseCache.get(ctx);
  if (!m) pulseCache.set(ctx, (m = new Map()));
  if (!m.has(duty)) {
    const N = 24, re = new Float32Array(N), im = new Float32Array(N); // poucos harmônicos: suave, sem serrilhado
    for (let n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * duty);
    m.set(duty, ctx.createPeriodicWave(re, im));
  }
  return m.get(duty);
}

const noiseCache = new WeakMap();
function noiseBuf(ctx) {
  let b = noiseCache.get(ctx);
  if (!b) {
    b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    noiseCache.set(ctx, b);
  }
  return b;
}

function track(node, end) {
  engine.voices++;
  node.onended = () => { engine.voices--; };
  node.stop(end);
}

/**
 * Nota. wave: p12 p25 p50 tri sine saw. slide = frequência final (glissando). lp = passa-baixa.
 * vib = [Hz, profundidade em cents].
 */
export function tone(ctx, dest, t, o) {
  if (engine.voices >= maxVoices()) return;
  const { wave = 'p25', f, dur = 0.2, vol = 0.2, a = 0.004, r = 0.08, slide, lp, vib, detune = 0 } = o;
  const osc = ctx.createOscillator();
  if (wave[0] === 'p') osc.setPeriodicWave(pulse(ctx, Number(wave.slice(1)) / 100));
  else osc.type = wave === 'tri' ? 'triangle' : wave === 'saw' ? 'sawtooth' : 'sine';
  osc.frequency.setValueAtTime(f, t);
  if (slide) osc.frequency.exponentialRampToValueAtTime(slide, t + dur);
  osc.detune.value = detune;
  if (vib) {
    const l = ctx.createOscillator(), lg = ctx.createGain();
    l.frequency.value = vib[0]; lg.gain.value = vib[1];
    l.connect(lg).connect(osc.detune); l.start(t); l.stop(t + dur + r + 0.05);
  }
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + a);
  g.gain.setValueAtTime(vol, t + Math.max(a, dur - 0.01));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
  let out = osc;
  if (lp) { const fl = ctx.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; osc.connect(fl); out = fl; }
  out.connect(g).connect(dest);
  osc.start(t);
  track(osc, t + dur + r + 0.02);
}

/** Rajada de ruído filtrado: chimbau, caixa, martelada, vento. */
export function noise(ctx, dest, t, o) {
  if (engine.voices >= maxVoices()) return;
  const { dur = 0.05, vol = 0.15, hp, lp, bp, q = 1, a = 0.002, r = 0.03, loop = false } = o;
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf(ctx); src.loop = true;
  let n = src;
  const chain = (type, freq) => { const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; n.connect(f); n = f; };
  if (hp) chain('highpass', hp);
  if (lp) chain('lowpass', lp);
  if (bp) chain('bandpass', bp);
  const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + a);
  if (!loop) g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
  n.connect(g).connect(dest);
  src.start(t, Math.random() * 0.5);
  if (!loop) track(src, t + dur + r + 0.02);
  return { src, gain: g };
}
