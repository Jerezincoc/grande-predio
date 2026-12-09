import { advanceJobs } from './builders.js';
import { phaseOf } from './clock.js';
import { collection, roomIncome, stockCap } from './econ.js';
import { gainResidentXp, residentBonus } from './residents.js';

/**
 * Um passo de simulação de `dt` segundos.
 * opts.incomeMult e opts.jobsMult reduzem renda e obras (usado no tempo offline).
 * Salas atendidas pela Central pagam direto no caixa; as outras guardam a renda (até o teto)
 * para o jogador coletar tocando. Devolve o dinheiro que entrou no caixa.
 */
export function tick(B, state, dt, { incomeMult = 1, jobsMult = 1 } = {}) {
  advanceJobs(B, state, dt * jobsMult);
  const phase = phaseOf(B, state.time);
  const { auto } = collection(B, state);
  const bonus = residentBonus(B, state);
  let earned = 0;
  state.floors.forEach((f, i) => {
    for (const r of f.rooms) {
      if (r.building) continue;
      const amount = roomIncome(B, r.type, i + 1, phase, bonus, r.level) * dt * incomeMult;
      if (amount <= 0) continue;
      if (auto.has(r.id)) earned += amount;
      else r.stock = Math.min(stockCap(B, r.type, i + 1, r.level), (r.stock ?? 0) + amount);
    }
  });
  gainResidentXp(B, state, dt * incomeMult);
  state.money += earned;
  state.stats.earned += earned;
  state.time += dt;
  return earned;
}

/** Avança `seconds` em passos de `step` segundos. Devolve o dinheiro que entrou no caixa. */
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
