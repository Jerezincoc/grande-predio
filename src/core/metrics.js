// Métricas que as missões consultam (docs/missoes/dados/README.md). Cada uma é uma função pura do estado.
// Métrica sem função aqui é "inerte": a missão que a usa não aparece nem conclui até o motor medi-la.
import { allRooms } from './grid.js';
import { collection, incomePerSecond } from './econ.js';
import { resourceState } from './resources.js';
import { residentCount } from './residents.js';

// sala citada nos dados de missões -> tipo(s) que existem no balance (a v0.3 chamava de outro jeito)
const ALIAS = { apto_familiar: ['familiar'], apto_duplex: ['apto_grande'], loja: ['banca', 'loja', 'mercado'], reciclagem: ['lixo'] };

const rooms = (state) => allRooms(state).filter((r) => !r.building);
const roomsAll = (B, state) => state.floors.flatMap((f, i) => f.rooms.map((r) => ({ ...r, floor: i + 1 })));

/** Conjunto dos tipos de sala que o balance conhece (para saber se `sala:x` pode algum dia valer). */
const knows = (B, name) => (ALIAS[name] ?? [name]).some((t) => B.rooms[t] && !B.rooms[t].wip);

const FIXED = {
  'sala:elevador': (B, s) => s.elevators ?? 0, // infraestrutura sem espaço na grade (core/elevator.js): cabines prontas
  'sala:lobby': (B, s) => Number(!!s.lobby && !s.lobby.building),
  andar_max: (B, s) => s.floors.length,
  salas_total: (B, s) => rooms(s).length,
  renda_s: (B, s) => incomePerSecond(B, s),
  ganho_total: (B, s) => s.stats.earned,
  ganho_sessoes: (B, s) => s.stats.earnedActive ?? 0,
  pedreiros: (B, s) => s.builders,
  moradores_total: (B, s) => residentCount(B, s),
  central_cobranca: (B, s) => rooms(s).filter((r) => B.rooms[r.type].central).length,
  central_nivel_max: (B, s) => Math.max(0, ...rooms(s).filter((r) => B.rooms[r.type].central).map((r) => r.level)),
  central_cobertura_pct: (B, s) => { const c = collection(B, s); return c.total ? Math.round((100 * c.used) / c.total) : 100; },
  subsolos: (B, s) => s.basements.length,
  subsolo_salas: (B, s) => s.basements.reduce((n, f) => n + f.rooms.filter((r) => !r.building).length, 0),
  satisfacao: (B, s) => resourceState(B, s).satisfaction,
  coletas_manuais: (B, s) => s.stats.collects ?? 0,
  andares_completos: (B, s) => s.floors.filter((f, i) => f.rooms.filter((r) => !r.building).reduce((n, r) => n + B.rooms[r.type].cells, 0) >= B.cellsPerFloor).length,
};

/** Métricas parametrizadas: `nome:arg`. */
const PARAM = {
  sala: (B, s, arg) => rooms(s).filter((r) => (ALIAS[arg] ?? [arg]).includes(r.type)).length,
  nivel_ge: (B, s, arg) => rooms(s).filter((r) => r.level >= Number(arg)).length,
  moradores_nivel_ge: (B, s, arg) => (s.resident.level >= Number(arg) ? residentCount(B, s) : 0),
};

// ganchos que outros sistemas registram (subsolo, satisfação...)
export const extraMetrics = {};

/** A métrica `name` existe no motor (e, para `sala:x`, a sala existe no jogo)? */
export function isMeasurable(B, name) {
  if (name in FIXED || name in extraMetrics) return true;
  const [base, arg] = name.split(':');
  if (base === 'sala') return knows(B, arg);
  return base in PARAM || (name in extraMetrics);
}

/** Valor atual da métrica (ou undefined se ela é inerte). */
export function measure(B, state, name, memo = null) {
  if (memo?.has(name)) return memo.get(name);
  let v;
  if (name in FIXED) v = FIXED[name](B, state);
  else if (name in extraMetrics) v = extraMetrics[name](B, state);
  else {
    const [base, arg] = name.split(':');
    v = base in PARAM ? PARAM[base](B, state, arg) : undefined;
  }
  memo?.set(name, v);
  return v;
}

export { roomsAll };
