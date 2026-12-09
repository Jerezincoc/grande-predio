// Luz do ciclo dia/noite: funções puras (sem canvas), para o céu, a rua e as salas trocarem de fase
// de forma contínua e em horários levemente diferentes por sala. Os limites vêm de balance.json (clock).
import { mix } from './palette.js';

export const smooth = (t) => t * t * (3 - 2 * t);

/** Viradas de fase em ordem de horário: [hora, fase antes, fase depois]. */
export function edges(B) {
  const { dayFrom, duskFrom, nightFrom } = B.clock;
  return [[dayFrom, 'noite', 'dia'], [duskFrom, 'dia', 'entardecer'], [nightFrom, 'entardecer', 'noite']];
}

/**
 * Fase em `hour` com transição: { a, b, t }. Fora das janelas de virada (±`w` horas) devolve a fase pura
 * (a = b, t = 0). Dentro, `t` vai de 0 (fase `a`) a 1 (fase `b`) de modo suave.
 */
export function phaseBlend(B, hour, w) {
  for (const [e, a, b] of edges(B)) {
    let d = hour - e;
    if (d > 12) d -= 24; else if (d < -12) d += 24;
    if (d >= -w && d <= w) return { a, b, t: smooth((d + w) / (2 * w)) };
  }
  const { dayFrom, duskFrom, nightFrom } = B.clock;
  const p = hour >= dayFrom && hour < duskFrom ? 'dia' : hour >= duskFrom && hour < nightFrom ? 'entardecer' : 'noite';
  return { a: p, b: p, t: 0 };
}

/** Atraso/adiantamento da virada de uma sala (em horas, de -0.45 a +0.45), estável por id. */
export function roomShift(id) {
  let h = Math.imul(id + 7, 2246822507); h ^= h >>> 15; h = Math.imul(h, 3266489909); h ^= h >>> 13;
  return (((h >>> 0) % 1000) / 1000 - 0.5) * 0.9;
}

const AMB = { dia: ['#7a6a58', 0.02], entardecer: ['#8a4a34', 0.2], noite: ['#2a2440', 0.46] };
const DARK = { dia: 0, entardecer: 0.5, noite: 1 };
const q = (t) => Math.round(t * 16) / 16;

/** Escuridão de 0 (dia) a 1 (noite), contínua. */
export function darkness(B, hour) {
  const p = phaseBlend(B, hour, 0.8);
  return DARK[p.a] + (DARK[p.b] - DARK[p.a]) * p.t;
}

/** Cor do ambiente (tinta e força) misturada entre as fases, para escurecer a fachada e a rua. */
export function ambient(B, hour) {
  const p = phaseBlend(B, hour, 0.8), A = AMB[p.a], Bb = AMB[p.b];
  return { col: mix(A[0], Bb[0], q(p.t)), k: A[1] + (Bb[1] - A[1]) * q(p.t) };
}

/** Mistura uma tabela { fase: cor } entre as fases em `hour`. */
export function colorAt(B, table, hour, w = 0.8) {
  const p = phaseBlend(B, hour, w);
  return p.t === 0 ? table[p.a] : mix(table[p.a], table[p.b], q(p.t));
}
