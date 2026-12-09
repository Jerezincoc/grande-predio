import { advance } from './sim.js';

/**
 * Ao voltar ao jogo (ou reabrir a aba), simula o tempo que passou fora.
 * Renda offline é reduzida (offline.incomeRate) e o tempo é limitado (offline.capHours).
 * Devolve { seconds, earned, capped, report } ou null se o intervalo foi curto demais.
 */
export function applyOffline(B, state, elapsedSeconds) {
  const o = B.offline;
  if (!(elapsedSeconds >= o.minSeconds)) return null;
  const seconds = Math.min(elapsedSeconds, o.capHours * 3600);
  const report = { produced: 0, collected: 0, stored: 0, wasted: 0 };
  const earned = advance(B, state, seconds, { incomeMult: o.incomeRate, jobsMult: o.jobsRate, report }, 10);
  return { seconds, earned, capped: elapsedSeconds > seconds, report };
}
