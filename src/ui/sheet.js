// Painel inferior: escolher o que construir num espaço livre, ou ver a sala existente.
import { buildRoom, canBuildRoom, collectRoom, upgradeCentral } from '../core/actions.js';
import { phaseOf } from '../core/clock.js';
import { centralCapacity, collection, roomCost, roomIncome, roomTime, stockCap, upgradeCost } from '../core/econ.js';
import { fmtDuration, fmtMoney } from '../core/format.js';
import { freeRun, roomAt } from '../core/grid.js';
import { lockReason, residentBonus } from '../core/residents.js';
import { toast } from './hud.js';
import { allowedTypes } from '../core/tutorial.js';

/** Texto de recusa para o jogador; falta de dinheiro diz quanto falta. */
export function refusal(check, cost, money) {
  if (check.reason?.startsWith('Dinheiro')) return `Faltam $ ${fmtMoney(Math.max(1, Math.ceil(cost - money)))} para isso.`;
  return check.reason ?? 'Não deu.';
}

const el = () => document.getElementById('sheet');
let current = null; // { floor, cell }
let ctx = null; // { B, state }
let shownKind = null;

export function closeSheet() {
  current = null;
  el().hidden = true;
}

export function openSheet(B, state, floor, cell) {
  ctx = { B, state };
  current = { floor, cell };
  render();
}

const roomHere = () => roomAt(ctx.B, ctx.state, current.floor, current.cell);
const kindOf = (room) => (!room ? 'vazia' : room.building ? 'obra' : 'pronta');

function describe(B, state, floor, room) {
  const r = B.rooms[room.type];
  const job = state.jobs.find((j) => j.kind === 'room' && j.roomId === room.id);
  const head = `<strong>${r.label}</strong> · ${r.cells} espaços${r.height > 1 ? ` × ${r.height} andares` : ''}`;
  if (room.building) {
    return `${head}<br>Em obra: ${fmtDuration(job ? job.remaining : 0)} restantes${state.jobs.indexOf(job) >= state.builders ? ' (esperando pedreiro)' : ''}.`;
  }
  if (r.central) {
    const c = collection(B, state);
    return `${head} · nível ${room.level}/${r.central.maxLevel}<br>Atende ${centralCapacity(r, room.level)} pessoas. No prédio: ${c.used} de ${c.capacity} atendidas, ${c.total} no total (as demais coletam no toque).`;
  }
  if (r.income > 0) {
    const auto = collection(B, state).auto.has(room.id);
    const rate = roomIncome(B, room.type, floor, phaseOf(B, state.time), residentBonus(B, state)).toFixed(2).replace('.', ',');
    return `${head}<br>Renda: $ ${rate}/s · cobrança ${auto ? 'automática' : 'manual'}.` +
      (auto ? '' : `<br>Guardado: $ ${fmtMoney(room.stock)} de $ ${fmtMoney(stockCap(B, room.type, floor))}.`);
  }
  return head;
}

/** Botões de ação da sala pronta: coletar e, na Central, melhorar. */
function actionButtons(B, state, floor, room) {
  const r = B.rooms[room.type];
  const out = [];
  if (r.central) {
    out.push({ act: 'upgrade', run: () => upgradeCentral(B, state, floor, room.id).ok,
      label: () => { const c = upgradeCost(r, room.level); return c === null ? 'Nível máximo' : `Melhorar para o nível ${room.level + 1} · $ ${fmtMoney(c)}`; },
      enabled: () => { const c = upgradeCost(r, room.level); return c !== null && state.money >= c; },
      why: () => { const c = upgradeCost(r, room.level); return c === null ? 'A Central já está no nível máximo.' : `Faltam $ ${fmtMoney(Math.ceil(c - state.money))} para melhorar.`; } });
  } else if (r.income > 0) {
    out.push({ act: 'collect', run: () => collectRoom(state, floor, room.id).ok,
      label: () => `Coletar $ ${fmtMoney(room.stock)}`, enabled: () => room.stock >= 1,
      why: () => 'Ainda não juntou nada para coletar.' });
  }
  return out;
}

let actions = [];

function render() {
  const { B, state } = ctx;
  const { floor, cell } = current;
  const room = roomHere();
  shownKind = kindOf(room);
  const root = el();
  root.hidden = false;
  const head = `<h2>Andar ${floor}</h2>`;
  if (!room) {
    const run = freeRun(B, state, floor, cell);
    root.innerHTML = head + `<p>${run.end - run.start} espaços livres aqui. O que vai funcionar?</p><div class="opts"></div>`;
    const opts = root.querySelector('.opts');
    for (const [type, r] of Object.entries(B.rooms)) {
      if (allowedTypes(state) && !allowedTypes(state).includes(type)) continue; // menu que cresce com o tutorial
      if (r.wip) continue; // dados prontos, mecânica ainda não existe (serviços, subsolo)
      if (r.cells > run.end - run.start) continue; // não cabe
      if (r.onlyFloor && r.onlyFloor !== floor) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.type = type;
      b.dataset.info = `· ${r.cells} esp.${r.height > 1 ? ` × ${r.height} andares` : ''} · ${fmtDuration(roomTime(B, state, floor, type))}`;
      b.innerHTML = `<span>${r.label} <small></small></span><b></b>`;
      b.addEventListener('click', () => {
        const r = buildRoom(B, state, floor, cell, type);
        if (r.ok) closeSheet();
        else toast(refusal(r, roomCost(B, state, floor, type), state.money));
      });
      opts.append(b);
    }
    if (!opts.children.length) opts.innerHTML = '<p>Nada cabe nesse vão.</p>';
    refreshOptions();
  } else {
    root.innerHTML = `${head}<p>${describe(B, state, floor, room)}</p>`;
    actions = room.building ? [] : actionButtons(B, state, floor, room);
    for (const a of actions) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.addEventListener('click', () => { if (!a.run()) toast(a.why()); });
      a.el = b;
      root.append(b);
    }
    refreshActions();
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.textContent = 'Fechar';
  close.addEventListener('click', closeSheet);
  root.append(close);
}

function refreshActions() {
  for (const a of actions) {
    a.el.textContent = a.label();
    a.el.setAttribute('aria-disabled', String(!a.enabled()));
  }
}

function refreshOptions() {
  const { B, state } = ctx;
  for (const b of el().querySelectorAll('.opt')) {
    const cost = roomCost(B, state, current.floor, b.dataset.type);
    b.querySelector('b').textContent = `$ ${fmtMoney(cost)}`;
    const check = canBuildRoom(B, state, current.floor, current.cell, b.dataset.type);
    const why = lockReason(B, state, b.dataset.type) ?? (check.reason?.startsWith('Dinheiro') ? null : check.reason);
    b.querySelector('small').textContent = !check.ok && why ? `· ${why}` : b.dataset.info;
    // aria-disabled (e não disabled): o toque ainda explica por que não dá
    b.setAttribute('aria-disabled', String(!check.ok));
  }
}

/** Chamado a cada quadro: atualiza só o que muda, sem recriar botões (um clique não se perde). */
export function refreshSheet() {
  if (!current) return;
  const { B, state } = ctx;
  const room = roomHere();
  if (kindOf(room) !== shownKind) return render();
  if (shownKind === 'vazia') return refreshOptions();
  const p = el().querySelector('p');
  const text = describe(B, state, current.floor, room);
  if (p.innerHTML !== text) p.innerHTML = text;
  refreshActions();
}
