// Painel inferior: escolher o que construir num espaço livre, ou ver a sala existente.
import { buildRoom, canBuildRoom } from '../core/actions.js';
import { phaseOf } from '../core/clock.js';
import { roomCost, roomIncome, roomTime } from '../core/econ.js';
import { fmtDuration, fmtMoney } from '../core/format.js';
import { freeRun, roomAt } from '../core/grid.js';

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

const roomHere = () => roomAt(ctx.B, ctx.state.floors[current.floor - 1], current.cell);
const kindOf = (room) => (!room ? 'vazia' : room.building ? 'obra' : 'pronta');

function describe(B, state, floor, room) {
  const r = B.rooms[room.type];
  const job = state.jobs.find((j) => j.kind === 'room' && j.roomId === room.id);
  const body = room.building
    ? `Em obra: ${fmtDuration(job ? job.remaining : 0)} restantes${state.jobs.indexOf(job) >= state.builders ? ' (esperando pedreiro)' : ''}.`
    : `Renda agora: $ ${roomIncome(B, room.type, floor, phaseOf(B, state.time)).toFixed(2).replace('.', ',')}/s.`;
  return `<strong>${r.label}</strong> · ${r.cells} espaços<br>${body}`;
}

function render() {
  const { B, state } = ctx;
  const { floor, cell } = current;
  const room = roomHere();
  shownKind = kindOf(room);
  const root = el();
  root.hidden = false;
  const head = `<h2>Andar ${floor}</h2>`;
  if (!room) {
    const run = freeRun(B, state.floors[floor - 1], cell);
    root.innerHTML = head + `<p>${run.end - run.start} espaços livres aqui. O que vai funcionar?</p><div class="opts"></div>`;
    const opts = root.querySelector('.opts');
    for (const [type, r] of Object.entries(B.rooms)) {
      if (r.cells > run.end - run.start) continue; // não cabe
      if (r.onlyFloor && r.onlyFloor !== floor) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.type = type;
      b.innerHTML = `<span>${r.label} <small>· ${r.cells} esp. · ${fmtDuration(roomTime(B, state, floor, type))}</small></span><b></b>`;
      b.addEventListener('click', () => {
        if (buildRoom(B, state, floor, cell, type).ok) closeSheet();
      });
      opts.append(b);
    }
    if (!opts.children.length) opts.innerHTML = '<p>Nada cabe nesse vão.</p>';
    refreshOptions();
  } else {
    root.innerHTML = `${head}<p>${describe(B, state, floor, room)}</p>`;
  }
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'close';
  close.textContent = 'Fechar';
  close.addEventListener('click', closeSheet);
  root.append(close);
}

function refreshOptions() {
  const { B, state } = ctx;
  for (const b of el().querySelectorAll('.opt')) {
    const cost = roomCost(B, state, current.floor, b.dataset.type);
    b.querySelector('b').textContent = `$ ${fmtMoney(cost)}`;
    b.disabled = !canBuildRoom(B, state, current.floor, current.cell, b.dataset.type).ok;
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
}
