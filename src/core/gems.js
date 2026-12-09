// Gemas: moeda rara. Só entram por missões (missions.js) e saem por estes ralos (economia v0.5, seção 6).
import { finishJob } from './builders.js';

const no = (reason) => ({ ok: false, reason });

export const gemsOf = (state) => state.gems ?? 0;

/** Quantas obras cabem ao mesmo tempo na fila (as em andamento contam). */
export const queueCapacity = (B, state) => state.builders + B.gems.queueBase + (state.shop?.queue ?? 0);

/** Cabe mais uma obra na fila? Use esta checagem em toda ação que enfileira (sala, andar, escavação, reforma, elevador). */
export function canQueue(B, state) {
  return state.jobs.length < queueCapacity(B, state) ? { ok: true } : { ok: false, reason: 'A fila de obras está cheia.' };
}

/** Teto de horas de ausência com os depósitos comprados. */
export const offlineCapHours = (B, state) => B.offline.capHours + B.gems.shop.depositHours * (state.shop?.deposit ?? 0);

/** Preço da próxima compra de cada ralo, ou null se já esgotou. */
export function shopPrices(B, state) {
  const sh = B.gems.shop;
  return {
    builder: state.builders - B.builders.start < sh.builder.length && state.builders < B.builders.max ? sh.builder[state.builders - B.builders.start] : null,
    queue: sh.queue[state.shop?.queue ?? 0] ?? null,
    deposit: sh.deposit[state.shop?.deposit ?? 0] ?? null,
  };
}

function pay(state, price, what) {
  if (price === null) return no(`${what}: já está no máximo.`);
  if (gemsOf(state) < price) return no(`Faltam ${price - gemsOf(state)} gemas.`);
  state.gems -= price;
  state.stats.gemsSpent = (state.stats.gemsSpent ?? 0) + price;
  return { ok: true, price };
}

export function buyBuilder(B, state) {
  const r = pay(state, shopPrices(B, state).builder, 'Pedreiros');
  if (r.ok) state.builders += 1;
  return r;
}

export function buyQueueSlot(B, state) {
  const r = pay(state, shopPrices(B, state).queue, 'Fila de obras');
  if (r.ok) state.shop.queue += 1;
  return r;
}

export function buyDeposit(B, state) {
  const r = pay(state, shopPrices(B, state).deposit, 'Depósito de ausência');
  if (r.ok) state.shop.deposit += 1;
  return r;
}

/** Gemas para terminar uma obra agora: 1 por 10 min restantes (arredondando para cima). */
export const rushCost = (B, job) => Math.max(1, Math.ceil(job.remaining / B.gems.shop.rushSeconds));

/** Acelera uma obra em andamento (com pedreiro) ou na fila: ela termina na hora. */
export function rushJob(B, state, jobId) {
  const job = state.jobs.find((j) => j.id === jobId);
  if (!job) return no('Essa obra não existe mais.');
  const r = pay(state, rushCost(B, job), 'Aceleração');
  if (!r.ok) return r;
  finishJob(B, state, job);
  return r;
}
