// Missões (docs/missoes): lidas de src/data/missoes.json. O motor só compara o estado atual com a meta
// (idempotente); concluir paga gemas e caixa uma única vez e guarda o id em state.missions.done.
import data from '../data/missoes.json';
import { isMeasurable, measure } from './metrics.js';
import { incomePerSecond, roomCost } from './econ.js';

export const MISSIONS = data.missoes;
const BY_ID = new Map(MISSIONS.map((m) => [m.id, m]));

const goalOf = (c) => (typeof c.v === 'string' && c.v.startsWith('$') ? data.refs[c.v.slice(1)] : c.v);
const holds = (op, a, b) => (op === '>=' ? a >= b : op === '>' ? a > b : op === '<=' ? a <= b : op === '<' ? a < b : a === b);

/** A missão só tem condições que o motor sabe medir? */
export const isActive = (B, m) => m.cond.every((c) => isMeasurable(B, c.m));

const isDone = (state, id) => state.missions.done.includes(id);
const isAvailable = (state, m) => !isDone(state, m.id) && (m.requer ?? []).every((id) => isDone(state, id));

/** Progresso das condições: [{ metric, value, goal }]. */
export function progressOf(B, state, m, memo = new Map()) {
  return m.cond.map((c) => ({ metric: c.m, value: measure(B, state, c.m, memo), goal: goalOf(c), ok: holds(c.op, measure(B, state, c.m, memo), goalOf(c)) }));
}

/** Gemas da missão (tier -> número). */
export const gemsFor = (B, m) => (typeof m.gemas === 'string' ? B.gems.tiers[m.gemas] ?? 0 : m.gemas ?? 0);

/** Caixa da missão: minutos de renda, nunca menos que uma kitinete. */
export function cashFor(B, state, m) {
  if (!m.caixa_min) return 0;
  return Math.max(Math.round(incomePerSecond(B, state) * 60 * m.caixa_min), roomCost(B, state, 1, 'kitinete'));
}

function complete(B, state, m) {
  state.missions.done.push(m.id);
  const gems = gemsFor(B, m), cash = cashFor(B, state, m);
  state.gems = (state.gems ?? 0) + gems;
  state.stats.gemsEarned = (state.stats.gemsEarned ?? 0) + gems;
  state.money += cash;
  return { id: m.id, titulo: m.titulo, gems, cash };
}

/**
 * Confere as missões disponíveis e conclui as que já valem (em cadeia: concluir libera a próxima).
 * Devolve a lista de { id, titulo, gems, cash } concluídas agora, para o aviso e o som.
 */
export function updateMissions(B, state) {
  const out = [];
  for (let again = true; again;) {
    again = false;
    const memo = new Map();
    for (const m of MISSIONS) {
      if (!isAvailable(state, m) || !isActive(B, m)) continue;
      if (progressOf(B, state, m, memo).every((p) => p.ok)) { out.push(complete(B, state, m)); again = true; break; }
    }
  }
  if (out.length) state.missions.recent = out.slice(-5);
  return out;
}

/**
 * O que o Mural/HUD desenha: a missão principal (trilha Obras), até 2 de "cantos" mais adiantadas,
 * e contagens. Missões inertes e tutorial ficam de fora.
 */
export function missionBoard(B, state) {
  const memo = new Map();
  const view = (m) => {
    const prog = progressOf(B, state, m, memo);
    return { id: m.id, titulo: m.titulo, texto: m.texto, trilha: m.trilha, tipo: m.tipo, gemas: gemsFor(B, m), caixaMin: m.caixa_min ?? 0, progresso: prog, fracao: Math.min(1, Math.min(...prog.map((p) => (p.goal ? Math.max(0, p.value) / p.goal : 1)))) };
  };
  const open = MISSIONS.filter((m) => m.trilha !== 'tutorial' && !m.oculta && isAvailable(state, m) && isActive(B, m));
  const main = open.find((m) => m.trilha === 'obras');
  const sides = open.filter((m) => m !== main && m.trilha !== 'obras').map(view).sort((a, b) => b.fracao - a.fracao).slice(0, 2);
  const active = MISSIONS.filter((m) => isActive(B, m));
  return {
    main: main ? view(main) : null,
    sides,
    done: state.missions.done.length,
    total: MISSIONS.length,
    activeTotal: active.length,
    gemsPossible: MISSIONS.reduce((n, m) => n + gemsFor(B, m), 0),
    recent: state.missions.recent ?? [],
  };
}

export const missionById = (id) => BY_ID.get(id);
