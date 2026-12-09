import { advanceJobs } from './builders.js';
import { phaseOf } from './clock.js';
import { incomePerSecond } from './econ.js';

/**
 * Um passo de simulação de `dt` segundos.
 * opts.incomeMult e opts.jobsMult reduzem renda e obras (usado no tempo offline).
 */
export function tick(B, state, dt, { incomeMult = 1, jobsMult = 1 } = {}) {
  advanceJobs(B, state, dt * jobsMult);
  const earned = incomePerSecond(B, state, phaseOf(B, state.time)) * dt * incomeMult;
  state.money += earned;
  state.stats.earned += earned;
  state.time += dt;
  return earned;
}

/** Avança `seconds` em passos de `step` segundos. Devolve o dinheiro ganho. */
export function advance(B, state, seconds, opts, step = 1) {
  let earned = 0;
  let left = seconds;
  while (left > 1e-9) {
    const dt = Math.min(step, left);
    earned += tick(B, state, dt, opts);
    left -= dt;
  }
  return earned;
}
