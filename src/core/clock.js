// Relógio do jogo: 1 dia = clock.cycleSeconds segundos de jogo. Tudo derivado de `state.time`,
// então o ciclo avança igualzinho online e offline.

/** Hora do dia (0 a 24) para o tempo de jogo `t` em segundos. */
export function hourOf(B, t) {
  const { cycleSeconds, startHour } = B.clock;
  return (startHour + (t / cycleSeconds) * 24) % 24;
}

/** Número do dia, começando em 1. */
export function dayOf(B, t) {
  const { cycleSeconds, startHour } = B.clock;
  return 1 + Math.floor(((startHour / 24) * cycleSeconds + t) / cycleSeconds);
}

/** 'dia' | 'entardecer' | 'noite' */
export function phaseOfHour(B, hour) {
  const { dayFrom, duskFrom, nightFrom } = B.clock;
  if (hour >= dayFrom && hour < duskFrom) return 'dia';
  if (hour >= duskFrom && hour < nightFrom) return 'entardecer';
  return 'noite';
}

export const phaseOf = (B, t) => phaseOfHour(B, hourOf(B, t));

/** "08:30" */
export function formatClock(hour) {
  const h = Math.floor(hour);
  const m = Math.floor((hour - h) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Uma hora representativa de `phase` para projeções (fora do almoço): o começo da fase mais meia hora. */
export function phaseSampleHour(B, phase) {
  const { dayFrom, duskFrom, nightFrom } = B.clock;
  return phase === 'dia' ? dayFrom + 1 : phase === 'entardecer' ? duskFrom + 0.5 : nightFrom + 0.5;
}

/** Segundos de jogo até a próxima virada de fase ou do almoço (o passo da simulação não atravessa nenhuma) a partir de `t`. */
export function secondsToPhaseChange(B, t) {
  const { cycleSeconds, dayFrom, duskFrom, nightFrom, lunchFrom, lunchTo } = B.clock;
  const h = hourOf(B, t);
  let best = Infinity;
  for (const edge of [dayFrom, duskFrom, nightFrom, lunchFrom, lunchTo].filter((e) => e !== undefined)) {
    const dh = (edge - h + 24) % 24 || 24;
    best = Math.min(best, dh);
  }
  return (best / 24) * cycleSeconds;
}
