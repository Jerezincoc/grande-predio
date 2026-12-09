// Recursos do prédio: energia, água, lixo, comida e serviços (S6/S7). Funções puras do estado.
// - Energia: cada sala produtiva pronta pede `demandPerRoom`; a oferta é a ligação da cidade + geradores
//   (e baterias à noite), com bônus de subsolo. Cobertura = min(1, oferta/demanda); a produção só cai até `minCoverage`.
// - Água, lixo e serviços: o que cobre moradores acima de `freeResidents` (os primeiros usam a rede da cidade).
// - Comida: no almoço, banca/padaria/mercado atendem os funcionários; escritório rende officeBase + (1-officeBase) x cobertura.
// - Satisfação: 1 - soma(peso x falta de cobertura); ela mexe um pouco na renda por grupo (moradia, comércio, trabalho).
import R from '../data/resources.json';
import { hourOf, phaseOf } from './clock.js';
import { roomsWithLevel } from './grid.js';
import { residentCount } from './residents.js';

export const RESOURCES = R;

const cov = (supply, demand) => (demand <= 0 ? 1 : Math.min(1, supply / demand));
const ready = (B, state) => roomsWithLevel(state).filter((x) => !x.room.building).map((x) => ({ ...x, def: B.rooms[x.room.type] }));

/** O horário `hour` (0-24) cai no almoço? */
export const isLunch = (B, hour) => hour >= B.clock.lunchFrom && hour < B.clock.lunchTo;

/**
 * Estado dos recursos numa fase/hora. Devolve, por recurso, { supply, demand, coverage } (coverage de 0 a 1, sem piso),
 * `energy.mult` (a cobertura com o piso, que multiplica a produção), `satisfaction` e `mult` por grupo de sala.
 */
export function resourceState(B, state, phase = phaseOf(B, state.time), hour = hourOf(B, state.time)) {
  const rs = ready(B, state);
  const night = phase === 'noite';
  const sub = B.basement.serviceMult;

  // energia, água e lixo só pesam depois de escavar o B1: é o subsolo que libera esses recursos
  const active = state.basements.length > 0;
  // energia
  let supply = R.energy.baseSupply, demand = 0;
  for (const { level, def } of rs) {
    const here = level < 0 ? sub : 1; // serviço de base rende mais no subsolo
    if (def.energy) supply += def.energy * here;
    if (def.nightEnergy && night) supply += def.nightEnergy * here;
    if (def.income > 0) demand += R.energy.demandPerRoom;
  }
  const energy = { supply, demand, coverage: active ? cov(supply, demand) : 1, active };
  energy.mult = Math.max(R.energy.minCoverage, energy.coverage);

  // moradores e funcionários
  const residents = residentCount(B, state);
  const staff = rs.reduce((n, { def }) => n + (def.staff ?? 0), 0);
  const demandOver = (free, per) => Math.max(0, residents - free) * per;
  const capacity = (key) => rs.reduce((n, { def }) => n + (def[key] ?? 0) * (1), 0);
  const water = { supply: capacity('water'), demand: demandOver(R.water.freeResidents, R.water.perResident) };
  const trash = { supply: capacity('trash'), demand: demandOver(R.trash.freeResidents, R.trash.perResident) };
  const service = { supply: capacity('serves'), demand: demandOver(R.service.freeResidents, 1) };
  const food = { supply: rs.reduce((n, { def, room }) => n + (R.food.supply[room.type] ?? 0), 0), demand: staff * R.food.demandPerStaff };
  for (const x of [water, trash, service, food]) x.coverage = cov(x.supply, x.demand);
  if (!active) { water.coverage = 1; trash.coverage = 1; }
  water.active = trash.active = active;
  food.lunch = isLunch(B, hour);

  // satisfação e multiplicadores
  const w = R.satisfaction.weights;
  const satisfaction = Math.max(0, 1 - (w.energia * (1 - energy.coverage) + w.servico * (1 - service.coverage) + w.agua * (1 - water.coverage) + w.lixo * (1 - trash.coverage) + w.comida * (1 - food.coverage)));
  const imp = R.satisfaction.impact;
  const satMult = (g) => 1 - imp[g] * (1 - satisfaction);
  const services = rs.filter(({ def }) => def.group === 'servico').length;
  const upkeep = 1 - Math.min(R.service.maxUpkeepPct, services * R.service.upkeepPctPerRoom) / 100;
  return { energy, water, trash, service, food, satisfaction, upkeep, residents, staff, satMult: { moradia: satMult('moradia'), comercio: satMult('comercio'), trabalho: satMult('trabalho') } };
}

const GROUP = { moradia: 'moradia', comercio: 'comercio', trabalho: 'trabalho' };

/** Multiplicador de produção de uma sala do tipo `type` dado o estado de recursos `res`. */
export function productionMult(B, res, type) {
  const def = B.rooms[type];
  let m = res.energy.mult * res.upkeep * (res.satMult[GROUP[def.group]] ?? 1);
  if (def.group === 'trabalho' && res.food.lunch) m *= R.food.officeBase + (1 - R.food.officeBase) * res.food.coverage;
  return m;
}

/** Resumo para a interface: oferta, demanda, cobertura e o que falta, sem a UI conhecer as regras. */
export function resourceView(B, state) {
  const res = resourceState(B, state);
  const line = (x) => ({ supply: x.supply, demand: x.demand, coverage: x.coverage, deficit: Math.max(0, x.demand - x.supply) });
  return {
    energy: { ...line(res.energy), mult: res.energy.mult, penalty: 1 - res.energy.mult },
    water: line(res.water),
    trash: line(res.trash),
    service: line(res.service),
    food: { ...line(res.food), lunch: res.food.lunch },
    satisfaction: res.satisfaction,
    upkeep: 1 - res.upkeep,
  };
}
