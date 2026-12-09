// Fotografia do jogo para a interface desenhar, sem a UI precisar conhecer as regras.
// Só leitura: nada aqui altera o estado. Os campos crescem com os sistemas (gemas, recursos, subsolo).
import { digCost, digTime, canDigBasement } from './actions.js';
import { resourceView } from './resources.js';
import { missionBoard } from './missions.js';
import { gemsOf, offlineCapHours, queueCapacity, rushCost, shopPrices } from './gems.js';

export function gameView(B, state) {
  const prices = shopPrices(B, state);
  return {
    money: state.money,
    gems: {
      balance: gemsOf(state),
      earned: state.stats.gemsEarned ?? 0,
      spent: state.stats.gemsSpent ?? 0,
      // preço da próxima compra de cada ralo (null = esgotado) e se dá para pagar agora
      shop: Object.fromEntries(Object.entries(prices).map(([k, p]) => [k, { price: p, canBuy: p !== null && gemsOf(state) >= p }])),
      rush: state.jobs.map((j) => ({ jobId: j.id, kind: j.kind, floor: j.floor, remaining: j.remaining, price: rushCost(B, j), canBuy: gemsOf(state) >= rushCost(B, j) })),
    },
    queue: { used: state.jobs.length, capacity: queueCapacity(B, state), builders: state.builders },
    offline: { capHours: offlineCapHours(B, state) },
    resources: resourceView(B, state), // energia, água, lixo, serviços, comida, satisfação: oferta, demanda, cobertura, déficit
    basement: {
      built: state.basements.length, max: B.basement.max,
      dig: { cost: digCost(B, state), seconds: digTime(B, state), ...canDigBasement(B, state) }, // ok + reason
      levels: state.basements.map((f, i) => ({ level: -(i + 1), label: `B${i + 1}`, rooms: f.rooms.length })),
      serviceMult: B.basement.serviceMult,
    },
    missions: missionBoard(B, state),
  };
}
