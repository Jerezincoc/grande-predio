// Painel "Prédio": gemas (saldo, loja e missões), recursos (energia, água, lixo, comida) e subsolos B1 a B3.
// Só liga a interface às ações e à visão do motor (core/view.js); nenhuma regra mora aqui.
import { buildRoom, canBuildRoom, digBasement, typesForLevel } from '../core/actions.js';
import { roomCost } from '../core/econ.js';
import { fmtDuration, fmtMoney } from '../core/format.js';
import { buyBuilder, buyDeposit, buyQueueSlot } from '../core/gems.js';
import { gameView } from '../core/view.js';
import { freeRun } from '../core/grid.js';

const $ = (id) => document.getElementById(id);
const pct = (v) => `${Math.round(v * 100)}%`;
const RES = [['energy', 'Energia'], ['water', 'Água'], ['trash', 'Lixo'], ['service', 'Serviços'], ['food', 'Comida']];

function resourceRows(v) {
  return RES.map(([k, label]) => {
    const r = v.resources[k];
    const note = r.demand <= 0 ? 'sem demanda' : `${Math.floor(r.supply * 10) / 10} de ${Math.floor(r.demand * 10) / 10}`;
    const bad = r.demand > 0 && r.coverage < 1;
    const extra = k === 'energy' && r.penalty > 0 ? ` · produção -${pct(r.penalty)}` : '';
    return `<div class="rrow${bad ? ' bad' : ''}"><span>${label}</span><b>${r.demand <= 0 ? 'ok' : pct(r.coverage)}</b><small>${note}${extra}</small></div>`;
  }).join('') + `<div class="rrow"><span>Satisfação</span><b>${pct(v.resources.satisfaction)}</b><small>mexe um pouco na renda de todos</small></div>`;
}

function missionRows(m) {
  const one = (x, tag) => `<div class="mrow"><b>${tag}${x.titulo}</b><span>${x.texto ?? ''}</span><small>${x.gemas ? `◆ ${x.gemas} · ` : ''}${Math.round(x.fracao * 100)}%</small></div>`;
  return (m.main ? one(m.main, '') : '<p class="dim">Termine o tutorial para abrir as missões.</p>') + m.sides.map((x) => one(x, '')).join('') +
    `<p class="dim">${m.done} de ${m.activeTotal} missões possíveis hoje concluídas.</p>`;
}

function basementRows(B, state, v) {
  const d = v.basement.dig;
  let html = state.basements.length >= B.basement.max ? '' :
    `<button type="button" class="opt" data-act="dig" aria-disabled="${!d.ok}"><span>Escavar B${state.basements.length + 1} <small>${fmtDuration(d.seconds)}</small></span><b>$ ${fmtMoney(d.cost)}</b></button>` +
    (d.ok ? '' : `<p class="dim">${d.reason}</p>`);
  state.basements.forEach((f, i) => {
    const n = i + 1;
    html += `<h3>B${n}</h3><p class="dim">${f.rooms.length ? f.rooms.map((r) => `${B.rooms[r.type].label}${r.building ? ' (em obra)' : ''}`).join(', ') : 'vazio'}</p>`;
    for (const type of typesForLevel(B, -n)) {
      const ok = firstCell(B, state, -n, type) >= 0;
      html += `<button type="button" class="opt" data-act="build" data-n="${n}" data-type="${type}" aria-disabled="${!ok}"><span>${B.rooms[type].label} <small>${B.rooms[type].cells} esp.</small></span><b>$ ${fmtMoney(roomCost(B, state, n, type))}</b></button>`;
    }
  });
  return html || '<p class="dim">Nada escavado ainda.</p>';
}

/** Primeiro espaço do piso em que a sala cabe (e pode ser construída), ou -1. */
function firstCell(B, state, floor, type) {
  for (let c = 0; c < B.cellsPerFloor; c++) if (freeRun(B, state, floor, c) && canBuildRoom(B, state, floor, c, type).ok) return c;
  return -1;
}

function shopRows(B, v) {
  const s = v.gems.shop;
  const row = (key, label) => `<button type="button" class="opt" data-act="shop" data-key="${key}" aria-disabled="${!s[key].canBuy}"><span>${label}</span><b>${s[key].price === null ? 'esgotado' : `◆ ${s[key].price}`}</b></button>`;
  return row('builder', `Mais um pedreiro <small>${v.queue.builders} agora</small>`) + row('queue', `Vaga na fila <small>${v.queue.used} de ${v.queue.capacity}</small>`) + row('deposit', `Depósito de ausência <small>teto de ${v.offline.capHours} h</small>`);
}

let lastHtml = '';
export function renderPredio(B, state) {
  const dlg = $('dlg-predio');
  if (!dlg?.open) return;
  const v = gameView(B, state);
  const scroll = dlg.scrollTop;
  const html =
    `<h3>Gemas <b class="gem">◆ ${v.gems.balance}</b></h3>${missionRows(v.missions)}${shopRows(B, v)}` +
    `<h3>Recursos</h3>${resourceRows(v)}` +
    `<h3>Subsolos</h3>${basementRows(B, state, v)}`;
  if (html === lastHtml) return; // não refaz o painel (e o foco do teclado) sem mudança
  lastHtml = html;
  $('predio-body').innerHTML = html;
  dlg.scrollTop = scroll;
}

export function bindPredio({ B, getState, toast }) {
  const dlg = $('dlg-predio');
  $('btn-predio').addEventListener('click', () => {
    const from = document.activeElement;
    dlg.addEventListener('close', () => from?.focus?.(), { once: true });
    if (!dlg.open) dlg.showModal();
    lastHtml = '';
    renderPredio(B, getState());
  });
  $('predio-close').addEventListener('click', () => dlg.close());
  $('predio-body').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const state = getState();
    let r;
    if (b.dataset.act === 'dig') r = digBasement(B, state);
    else if (b.dataset.act === 'shop') r = { builder: buyBuilder, queue: buyQueueSlot, deposit: buyDeposit }[b.dataset.key](B, state);
    else {
      const n = Number(b.dataset.n), type = b.dataset.type, c = firstCell(B, state, -n, type);
      r = c < 0 ? canBuildRoom(B, state, -n, 0, type) : buildRoom(B, state, -n, c, type);
      if (c < 0 && r.ok) r = { ok: false, reason: 'Não cabe nesse subsolo.' };
    }
    if (!r.ok) toast(r.reason);
    renderPredio(B, state);
  });
}
