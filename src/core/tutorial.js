// Tutorial guiado: as 8 primeiras missões de docs/missoes/tutorial.md (t1 a t8), adaptadas ao
// protótipo (sem gemas ainda). Uma missão por vez, texto curto no mural, menu que cresce e
// "garantia de custo": se faltar dinheiro por mais de 10 s, o jogo completa a diferença.
import { pendingFloorJob } from './builders.js';
import { floorCost, roomCost, roomCount } from './econ.js';
import { roomAt } from './grid.js';
import { residentCount } from './residents.js';

export const WAIT_GRANT = 10; // segundos esperando dinheiro antes de completar a diferença
export const MIN_SEE = 4; // segundos mínimos num passo de "só olhar" (t3)

const totalRooms = (s) => s.floors.reduce((n, f) => n + f.rooms.length, 0);
const floorsOrPending = (s) => Math.max(s.floors.length, pendingFloorJob(s)?.floor ?? 0);

export const STEPS = [
  { id: 't1', titulo: 'Primeira moradia', texto: 'Toque no vazio do térreo e construa um apartamento.',
    allow: ['apto'], alvo: 'vazio', compra: (B, s) => roomCost(B, s, 1, 'apto'),
    feito: (B, s) => roomCount(s, 'apto') >= 1 },
  { id: 't2', titulo: 'Aluguel na mão', texto: 'Toque na moeda do apartamento para recolher o aluguel.',
    allow: ['apto'], alvo: 'moeda',
    entrar: (B, s) => { for (const f of s.floors) for (const r of f.rooms) if (!r.building && B.rooms[r.type].income > 0) r.stock = Math.max(r.stock ?? 0, 8); }, // o 1º aluguel já venceu
    feito: (B, s) => (s.stats.collects ?? 0) >= 1 },
  { id: 't3', titulo: 'Primeira chegada', texto: 'Toda moradia traz gente. Olhe os moradores lá em cima.',
    allow: ['apto'], alvo: 'moradores',
    feito: (B, s, t) => residentCount(B, s) >= 1 && t.hold >= MIN_SEE },
  { id: 't4', titulo: 'Fila de obras', texto: 'Enfileire mais obras. A fila anda sozinha, até com o jogo fechado.',
    allow: ['apto', 'kitinete'], alvo: 'vazio', compra: (B, s) => roomCost(B, s, 1, 'kitinete'),
    feito: (B, s) => totalRooms(s) >= 3 },
  { id: 't5', titulo: 'Central de Cobrança', texto: 'Construa a Central. Depois dela o aluguel se recolhe sozinho.',
    dica: (B, s) => (residentCount(B, s) < B.rooms.central.unlock.residents ? `A Central pede ${B.rooms.central.unlock.residents} moradores. Construa mais moradias.` : null),
    allow: ['apto', 'kitinete', 'central'], alvo: 'vazio', compra: (B, s) => roomCost(B, s, 1, 'central'),
    feito: (B, s) => roomCount(s, 'central') >= 1 },
  { id: 't6', titulo: 'Primeira loja', texto: 'Quem mora precisa comprar. Construa uma banca.',
    dica: (B, s) => (residentCount(B, s) < B.rooms.banca.unlock.residents ? `A banca pede ${B.rooms.banca.unlock.residents} moradores.` : null),
    allow: ['apto', 'kitinete', 'central', 'banca'], alvo: 'vazio', compra: (B, s) => roomCost(B, s, 1, 'banca'),
    feito: (B, s) => roomCount(s, 'banca') >= 1 },
  { id: 't7', titulo: 'Para cima', texto: 'Todo prédio começa por uma laje. Construa o 2º andar.',
    allow: ['apto', 'kitinete', 'central', 'banca'], alvo: 'andar', compra: (B, s) => floorCost(B, 2),
    feito: (B, s) => floorsOrPending(s) >= 2 },
  { id: 't8', titulo: 'Terceiro andar', texto: 'Mais um andar. Daqui a vista já compensa.',
    allow: ['apto', 'kitinete', 'central', 'banca'], alvo: 'andar', compra: (B, s) => floorCost(B, 3),
    feito: (B, s) => floorsOrPending(s) >= 3 },
];

export const newTutorial = () => ({ step: 0, hold: 0, wait: 0, entered: false, skipped: false });
/** Quem já tinha um save antes do tutorial existir não precisa dele. */
export const finishedTutorial = () => ({ step: STEPS.length, hold: 0, wait: 0, entered: false, skipped: false });

export const tutorialActive = (state) => !!state.tutorial && !state.tutorial.skipped && state.tutorial.step < STEPS.length;
export const currentStep = (state) => (tutorialActive(state) ? STEPS[state.tutorial.step] : null);

/** Tipos de sala que o menu mostra agora (null = todos). */
export const allowedTypes = (state) => currentStep(state)?.allow ?? null;

/** O botão de andar só aparece no passo t7 em diante. */
export const floorButtonVisible = (state) => !tutorialActive(state) || state.tutorial.step >= STEPS.findIndex((s) => s.id === 't7');

/** Salas que o tutorial ainda vai pedir no térreo, com a ordem em que o jogador as encontra. */
const REQUIRED = ['central', 'banca'];

/** Moradores já garantidos (prontos ou em obra) no térreo e acima. */
function plannedResidents(B, state) {
  let n = 0;
  for (const f of state.floors) for (const r of f.rooms) if (B.rooms[r.type].housing) n += B.rooms[r.type].people;
  return n;
}

/**
 * O que ainda cabe no térreo, se `extra` (uma sala nova { x, cells, type }) fosse construída?
 * O tutorial exige Central + Banca (e moradores suficientes para liberá-las): quem enche o térreo com
 * moradia nas casas erradas ficaria sem caminho. Devolve true se ainda há um jeito de terminar.
 */
export function tutorialFeasible(B, state, extra = null) {
  const have = (t) => roomCount(state, t) + (extra?.type === t ? 1 : 0) > 0;
  const need = REQUIRED.filter((t) => !have(t));
  if (!need.length) return true;
  const used = Array.from({ length: B.cellsPerFloor }, (_, c) => !!roomAt(B, state, 1, c));
  if (extra) for (let c = extra.x; c < extra.x + extra.cells; c++) used[c] = true;
  const runs = [];
  for (let c = 0, len = 0; c <= used.length; c++) {
    if (c < used.length && !used[c]) len++;
    else { if (len) runs.push(len); len = 0; }
  }
  // encaixa as salas obrigatórias nas faixas livres (maior primeiro)
  const widths = need.map((t) => B.rooms[t].cells).sort((a, b) => b - a);
  for (const w of widths) {
    const i = runs.findIndex((r) => r >= w);
    if (i < 0) return false;
    runs[i] -= w;
  }
  // moradores que ainda faltam cabem (1 por espaço, com kitinetes) no que sobrou
  const planned = plannedResidents(B, state) + (extra && B.rooms[extra.type].housing ? B.rooms[extra.type].people : 0);
  const want = Math.max(...need.map((t) => B.rooms[t].unlock?.residents ?? 0));
  return runs.reduce((a, b) => a + b, 0) >= Math.max(0, want - planned);
}

/** Motivo para recusar uma sala nova (x já encaixado) por pôr o fim do tutorial em risco, ou null. */
export function tutorialReserve(B, state, floor, x, type) {
  if (!tutorialActive(state) || floor !== 1 || x < 0 || REQUIRED.includes(type)) return null;
  if (tutorialFeasible(B, state, { x, cells: B.rooms[type].cells, type })) return null;
  return 'Guarde espaço no térreo para a Central (3) e a banca (2).';
}

export function skipTutorial(state) { if (state.tutorial) state.tutorial.skipped = true; }

/**
 * Chamado a cada passo da simulação. Devolve { done: 't3' } ao concluir um passo,
 * { grant: valor } quando completou dinheiro, ou null.
 */
export function advanceTutorial(B, state, dt) {
  if (!tutorialActive(state)) return null;
  const t = state.tutorial;
  if (!tutorialFeasible(B, state)) { t.skipped = true; return { done: 'travado', last: true, stuck: true }; } // save antigo sem saída: libera o jogo
  const step = STEPS[t.step];
  step.entrar?.(B, state); // idempotente: roda a cada passo (a sala pode ainda estar em obra ao entrar no passo)
  t.hold += dt;
  if (step.feito(B, state, t)) {
    t.step += 1; t.hold = 0; t.wait = 0; t.entered = false;
    return { done: step.id, last: t.step >= STEPS.length };
  }
  const cost = step.compra?.(B, state);
  const blocked = step.dica?.(B, state); // falta morador: dinheiro não resolve
  if (cost && !blocked && state.money < cost) {
    t.wait += dt;
    if (t.wait >= WAIT_GRANT) { const g = cost - state.money; state.money = cost; t.wait = 0; return { grant: g }; }
  } else t.wait = 0;
  return null;
}
