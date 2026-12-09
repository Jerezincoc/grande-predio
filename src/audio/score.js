// Partitura procedural, pura (sem WebAudio): devolve os eventos de UM compasso (16 passos).
// Dá para testar em Node. Cada fase do dia tem tom, andamento, acordes e timbres próprios.
// Os 4 acordes se repetem a cada 4 compassos e a melodia a cada 8: é isso que hipnotiza.
import { hash, mulberry32 } from './rng.js';

export const PHASES = {
  dia: {
    bpm: 92, swing: 0, name: 'Manhã de padaria',
    chords: [[48, 52, 55, 59], [45, 48, 52, 55], [41, 45, 48, 52], [43, 47, 50, 53]], // Cmaj7 Am7 Fmaj7 G7
    scale: [72, 74, 76, 79, 81, 84], // pentatônica de Dó
    drums: true, lead: 'pulse', density: 0.55,
  },
  entardecer: {
    bpm: 78, swing: 0.2, name: 'Volta pra casa',
    chords: [[41, 45, 48, 52], [38, 41, 45, 48], [46, 50, 53, 57], [48, 52, 55, 57]], // Fmaj7 Dm7 Bbmaj7 C6
    scale: [65, 67, 69, 72, 74, 77], // pentatônica de Fá
    drums: true, lead: 'epiano', density: 0.4,
  },
  noite: {
    bpm: 64, swing: 0.1, name: 'Janelas acesas',
    chords: [[45, 48, 52, 55, 59], [41, 45, 48, 52], [48, 52, 55, 59], [40, 43, 47, 50]], // Am9 Fmaj7 Cmaj7 Em7
    scale: [69, 72, 74, 76, 79, 81], // pentatônica de Lá menor
    drums: false, lead: 'bell', density: 0.28,
  },
};

const ARP = [0, 1, 2, 3, 2, 1, 2, 3]; // ordem das notas do acorde, em colcheias
const LEAD_STEPS = [0, 3, 6, 8, 10, 12, 14];

/**
 * Eventos de um compasso. `inst`: bass | arp | pad | lead | hat | kick | snare.
 * `step` 0..15, `len` em passos, `vel` 0..1, `midi`.
 */
export function buildBar(phase, bar) {
  const P = PHASES[phase];
  const chord = P.chords[bar % 4];
  const ev = [];
  // baixo: fundamental no 1 e no 3 (com uma nota de passagem no fim do ciclo)
  ev.push({ inst: 'bass', step: 0, len: 6, midi: chord[0], vel: 0.9 });
  ev.push({ inst: 'bass', step: 8, len: 4, midi: chord[0] + (bar % 4 === 3 ? 7 : 0), vel: 0.6 });
  // arpejo constante, a "esteira" do loop
  for (let i = 0; i < 8; i++) {
    const midi = chord[ARP[i] % chord.length] + 12;
    ev.push({ inst: 'arp', step: i * 2, len: 1.6, midi, vel: i % 4 === 0 ? 0.55 : 0.35 });
  }
  // colchão em notas longas
  ev.push({ inst: 'pad', step: 0, len: 16, midi: chord[1] + 12, vel: 0.5 });
  ev.push({ inst: 'pad', step: 0, len: 16, midi: chord[2] + 12, vel: 0.4 });
  if (P.drums) {
    ev.push({ inst: 'kick', step: 0, len: 1, vel: 0.8 }, { inst: 'kick', step: 10, len: 1, vel: 0.5 });
    ev.push({ inst: 'snare', step: 4, len: 1, vel: 0.5 }, { inst: 'snare', step: 12, len: 1, vel: 0.5 });
    for (let s = 0; s < 16; s += 2) ev.push({ inst: 'hat', step: s, len: 1, vel: s % 4 === 0 ? 0.35 : 0.2 });
  }
  // melodia: passeio por escala pentatônica, semente fixa por compasso (ciclo de 8)
  const rnd = mulberry32(hash(phase) + (bar % 8) * 977);
  const dens = P.density * (bar % 8 < 4 ? 0.6 : 1);
  let idx = 2 + Math.floor(rnd() * 2);
  for (const s of LEAD_STEPS) {
    if (rnd() > dens) continue;
    idx = Math.min(P.scale.length - 1, Math.max(0, idx + Math.floor(rnd() * 5) - 2));
    ev.push({ inst: 'lead', step: s, len: rnd() < 0.3 ? 4 : 2, midi: P.scale[idx], vel: 0.5 + rnd() * 0.25 });
  }
  return ev;
}

/** Segundos do passo (semicolcheia) e atraso por swing nas semicolcheias ímpares. */
export const stepSeconds = (phase) => 60 / PHASES[phase].bpm / 4;
export const swingDelay = (phase, step) => (step % 2 ? PHASES[phase].swing * stepSeconds(phase) : 0);
