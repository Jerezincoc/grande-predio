import { advanceJobs } from './builders.js';
import { hourOf, phaseOf, secondsToPhaseChange } from './clock.js';
import { productionMult, resourceState } from './resources.js';
import { collection, roomIncome, stockCap } from './econ.js';
import { gainResidentXp, residentBonus, residentCount } from './residents.js';

/**
 * Um passo de simulação de `dt` segundos.
 * opts.incomeMult e opts.jobsMult reduzem renda e obras (usado no tempo offline).
 * Salas atendidas pela Central pagam direto no caixa; as outras guardam a renda (até o teto)
 * para o jogador coletar tocando. Devolve o dinheiro que entrou no caixa.
 */
export function tick(B, state, dt, opts = {}) {
  // toda obra que termina no meio do passo divide o passo: reforma (taxa antiga e nova), sala nova e gerador
  // (oferta de energia) só valem depois da entrega, e o resultado não depende do tamanho do passo
  const jm = opts.jobsMult ?? 1;
  let left = dt, earned = 0;
  while (left > 1e-9) {
    const cut = jm > 0 ? Math.min(Infinity, ...state.jobs.slice(0, state.builders).map((j) => j.remaining / jm)) : Infinity;
    const step = cut > 1e-9 && cut < left ? cut : left;
    earned += tickStep(B, state, step, opts);
    left -= step;
  }
  return earned;
}

function tickStep(B, state, dt, opts = {}) {
  const { incomeMult = 1, jobsMult = 1 } = opts;
  // um passo nunca atravessa a virada de fase nem o almoço: renda e obras são pagas na fase em que aconteceram
  const toChange = secondsToPhaseChange(B, state.time);
  if (toChange > 1e-6 && dt > toChange) return tickStep(B, state, toChange, opts) + tickStep(B, state, dt - toChange, opts);
  const levels = new Map(state.floors.flatMap((f) => f.rooms.map((r) => [r.id, r.level]))); // nível antes de a obra entregar
  const phase = phaseOf(B, state.time + 1e-6); // logo após a borda, se o passo começa nela
  const { auto } = collection(B, state);
  const bonus = residentBonus(B, state);
  const res = resourceState(B, state, phase, hourOf(B, state.time + 1e-6)); // energia, comida, serviços: cobertura muda a produção
  // a cobertura (energia, Central) e a taxa valem para o passo inteiro com o estado de ANTES: o que a obra entrega só conta no passo seguinte
  const people = residentCount(B, state); // moradores do começo do passo: quem chega na entrega só conta no passo seguinte
  const finished = advanceJobs(B, state, dt * jobsMult);
  let earned = 0;
  state.floors.forEach((f, i) => {
    for (const r of f.rooms) {
      if (r.building) continue;
      // sala que ficou pronta neste passo só rende o tempo que sobrou depois da obra
      const ready = r.id in finished ? Math.min(dt, jobsMult > 0 ? finished[r.id] / jobsMult : 0) : dt;
      const amount = roomIncome(B, r.type, i + 1, phase, bonus, levels.get(r.id) ?? r.level) * productionMult(B, res, r.type) * ready * incomeMult;
      if (amount <= 0) continue;
      const rep = opts.report; // relatório opcional (volta do offline): produzido, guardado, perdido no teto, cobrado pela Central
      if (rep) rep.produced += amount;
      if (auto.has(r.id)) { earned += amount; if (rep) rep.collected += amount; }
      else {
        const before = r.stock ?? 0;
        r.stock = Math.min(stockCap(B, r.type, i + 1, levels.get(r.id) ?? r.level), before + amount);
        if (opts.offline) r.stockOff = Math.min(r.stock, (r.stockOff ?? 0) + r.stock - before); // parte do estoque que veio da ausência
        if (rep) { rep.stored += r.stock - before; rep.wasted += before + amount - r.stock; }
      }
    }
  });
  gainResidentXp(B, state, dt * incomeMult, people);
  state.money += earned;
  state.stats.earned += earned;
  if (!opts.offline) state.stats.earnedActive += earned;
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
