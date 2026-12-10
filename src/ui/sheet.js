// Painel inferior: escolher o que construir num espaço livre, ou ver a sala existente.
import { buildLobby, buildRoom, canBuildLobby, canBuildRoom, collectRoom, lobbyJob, upgradeCentral, upgradeJob, upgradeRoom } from '../core/actions.js';
import { phaseOf } from '../core/clock.js';
import { centralCapacity, collection, levelMult, roomCost, projectedRoomIncome, roomLevelCost, roomTime, stockCap, upgradeCost, visualTier } from '../core/econ.js';
import { emit } from '../events.js';
import { buildElevator, canBuildElevator, cabins, elevatorCapacity, elevatorCost, elevatorJob, elevatorLoad } from '../core/elevator.js';
import { fmtDuration, fmtMoney } from '../core/format.js';
import { freeRun, roomAt } from '../core/grid.js';
import { lockReason, residentBonus } from '../core/residents.js';
import { toast } from './hud.js';
import { allowedTypes } from '../core/tutorial.js';
import { previewBuild, shiftCell } from '../core/preview.js';
import { clearSelection, getSelection, setSelection } from './selection.js';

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
  const hadFocus = el().contains(document.activeElement); // Fechar, compra concluída ou Esc: o foco volta à vaga
  current = null;
  clearSelection();
  el().hidden = true;
  if (hadFocus) document.getElementById('view')?.focus();
}

/** Ficha do elevador (núcleo do prédio): vazio, em obra ou pronto, com capacidade e demanda. */
function describeCore(B, state) {
  const phase = phaseOf(B, state.time);
  const l = elevatorLoad(B, state, phase);
  const job = elevatorJob(state);
  const n = cabins(state);
  const estado = job ? `em obra: ${fmtDuration(job.remaining)} restantes${state.jobs.indexOf(job) >= state.builders ? ' (esperando pedreiro)' : ''}` : n ? `${n} ${n === 1 ? 'cabine pronta' : 'cabines prontas'}` : 'poço vazio, sem cabine';
  const fila = l.load > 1 ? `<b class="ruim">Gargalo:</b> falta lugar para ${Math.ceil(l.demand - l.capacity)} pessoas; formam fila nos andares.`
    : l.load > 0.75 ? 'Apertado: perto do limite.' : 'Folgado.';
  return `<div class="nivel"><b>Elevador</b> · ${estado}</div>` +
    `<dl><dt>Capacidade</dt><dd>${elevatorCapacity(B, state)} pessoas${job ? ` <small>sobe para ${elevatorCapacity(B, state) + B.elevator.perCabin} ao concluir</small>` : ''}</dd>` +
    `<dt>Demanda agora</dt><dd>${l.demand.toFixed(1).replace('.', ',')} pessoas</dd><dt>Situação</dt><dd>${fila}</dd></dl>` +
    `<p class="dim star">O elevador não gasta espaço das 12 vagas. A satisfação de moradores e as estrelas vão ler este número.</p>`;
}

function renderCore() {
  const { B, state } = ctx;
  const root = el();
  root.hidden = false;
  root.innerHTML = `<h2>Elevador</h2><div class="ficha">${describeCore(B, state)}</div><div class="pick"><button type="button" class="opt build-elev"></button></div>`;
  root.querySelector('.build-elev').addEventListener('click', () => {
    const r = buildElevator(B, state);
    if (!r.ok) toast(r.reason?.startsWith('Dinheiro') ? `Faltam $ ${fmtMoney(Math.max(1, Math.ceil(elevatorCost(B, state) - state.money)))} para o elevador.` : r.reason);
  });
  if (current.floor === 1) {
    const access = document.createElement('section');
    access.innerHTML = '<h2>Lobby · acesso do térreo</h2><p class="lobby-status"></p><button type="button" class="opt build-lobby"></button>';
    access.querySelector('button').addEventListener('click', () => {
      const result = buildLobby(B, state);
      if (!result.ok) toast(refusal(result, roomCost(B, state, 1, 'lobby'), state.money));
      const focus = document.activeElement === access.querySelector('button');
      refreshLobby();
      if (result.ok && focus) root.querySelector('.close').focus();
    });
    root.prepend(access);
  }
  const close = document.createElement('button');
  close.type = 'button'; close.className = 'close'; close.textContent = 'Fechar';
  close.addEventListener('click', closeSheet);
  root.append(close);
  refreshCore();
}

function refreshCore() {
  const { B, state } = ctx;
  const b = el().querySelector('.build-elev');
  const check = canBuildElevator(B, state);
  b.textContent = elevatorJob(state) ? 'Elevador em obra' : `Construir elevador · $ ${fmtMoney(elevatorCost(B, state))} · ${fmtDuration(B.elevator.baseTime * B.elevator.timeRate ** cabins(state))}`;
  b.setAttribute('aria-disabled', String(!check.ok));
  const f = el().querySelector('.ficha');
  const html = describeCore(B, state);
  if (f.innerHTML !== html) f.innerHTML = html;
  if (current.floor === 1) refreshLobby();
}

function refreshLobby() {
  const { B, state } = ctx;
  const b = el().querySelector('.build-lobby');
  const p = el().querySelector('.lobby-status');
  const job = lobbyJob(state);
  const check = canBuildLobby(B, state);
  const cost = roomCost(B, state, 1, 'lobby');
  const status = job
    ? `Em obra · ${fmtDuration(job.remaining)} restantes${state.jobs.indexOf(job) >= state.builders ? ' · aguardando pedreiro' : ''}`
    : state.lobby ? 'Lobby pronto.' : check.ok ? 'Obra estrutural fora das vagas.' : refusal(check, cost, state.money);
  if (p.textContent !== status) p.textContent = status;
  b.textContent = `Construir Lobby · $ ${fmtMoney(cost)} · ${fmtDuration(roomTime(B, state, 1, 'lobby'))}`;
  b.hidden = !!state.lobby;
  b.setAttribute('aria-disabled', String(!check.ok));
}

export function openSheet(B, state, floor, cell, { focus = false } = {}) {
  ctx = { B, state };
  current = { floor, cell };
  if (cell < 0) { clearSelection(); shownKind = 'nucleo'; renderCore(); if (focus) el().querySelector('.build-lobby:not([hidden]), .build-elev')?.focus(); return; }
  const room = roomHere();
  const prev = getSelection();
  // espaço livre: fica selecionado; a sala já escolhida continua valendo se couber no novo vão
  const keep = !room && prev?.type && !previewBuild(B, state, floor, cell, prev.type).reason?.startsWith('Não cabe') ? prev.type : null;
  if (room) clearSelection(); else setSelection({ floor, cell, type: keep });
  render();
  if (focus) el().querySelector('.opt:not([aria-disabled=true]), .close')?.focus();
}

const roomHere = () => roomAt(ctx.B, ctx.state, current.floor, current.cell);
const kindOf = (room) => (current?.cell < 0 ? 'nucleo' : !room ? 'vazia' : room.building ? 'obra' : 'pronta');

function describe(B, state, floor, room) {
  const r = B.rooms[room.type];
  const job = state.jobs.find((j) => j.kind === 'room' && j.roomId === room.id);
  const head = `<strong>${r.cells} ${r.cells === 1 ? 'espaço' : 'espaços'}${r.height > 1 ? ` × ${r.height} andares` : ''}</strong>`;
  if (room.building) {
    return `${head}<br>Em obra: ${fmtDuration(job ? job.remaining : 0)} restantes${state.jobs.indexOf(job) >= state.builders ? ' (esperando pedreiro)' : ''}.`;
  }
  if (r.central) {
    const c = collection(B, state);
    return `${head} · nível ${room.level}/${r.central.maxLevel}<br>Atende ${centralCapacity(r, room.level)} pessoas. No prédio: ${c.used} de ${c.capacity} atendidas, ${c.total} no total (as demais coletam no toque).`;
  }
  if (r.income > 0) {
    const auto = collection(B, state).auto.has(room.id);
    const phase = phaseOf(B, state.time);
    const bonus = residentBonus(B, state);
    const rate = (ph, lv = room.level) => projectedRoomIncome(B, state, floor, room, ph, lv); // com recursos, satisfação e almoço: igual ao que a simulação deposita
    const money = (v) => v.toFixed(2).replace('.', ',');
    const pct = (m) => `+${Math.round((m - 1) * 100)}%`;
    const next = room.level < B.levels.max ? ` → $ ${money(rate(phase, room.level + 1))} no nível ${room.level + 1}` : '';
    return `${head}` +
      `<div class="nivel"><b>Nível ${room.level}</b> de ${B.levels.max} · ${r.cells} ${r.cells === 1 ? 'espaço' : 'espaços'} · acabamento ${visualTier(B, room.level) + 1} de ${B.levels.reformaAt.length + 1}${r.housing || r.group === 'trabalho' ? ' · ★ 1 de 5' : ''}</div>` +
      `<dl><dt>Renda agora</dt><dd>$ ${money(rate(phase))}/s${next}<small>dia ${money(rate('dia'))} · tarde ${money(rate('entardecer'))} · noite ${money(rate('noite'))}</small></dd>` +
      `<dt>O que soma</dt><dd>nível ${pct(levelMult(B, room.level))} · moradores ${pct(bonus)} · andar ${pct(1 + B.floorIncomeMult * (floor - 1))}</dd>` +
      `<dt>Cobrança</dt><dd>${auto ? 'automática, pela Central' : `manual · guardado $ ${fmtMoney(room.stock)} de $ ${fmtMoney(stockCap(B, room.type, floor, room.level))}`}</dd>` +
      `<dt>Gente</dt><dd>${r.people ?? 0} ${r.people === 1 ? 'pessoa' : 'pessoas'}${r.housing ? ' moram aqui' : ' atendidas'}</dd></dl>` +
      `<p class="dim star">★ Estrela: exige nível ${B.levels.max}, variedade de lojas e satisfação. Chega com a próxima versão da economia.</p>`;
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
    out.push({ act: 'collect', run: () => { const g = collectRoom(state, floor, room.id); if (g.ok) emit('collect', { amount: g.amount, floor, id: room.id }); return g.ok; },
      label: () => `Coletar $ ${fmtMoney(room.stock)}`, enabled: () => room.stock >= 1,
      why: () => 'Ainda não juntou nada para coletar.' });
    out.push({ act: 'level',
      run: () => upgradeRoom(B, state, floor, room.id).ok,
      label: () => {
        const c = roomLevelCost(B, floor, room.type, room.level);
        const job = upgradeJob(state, room.id);
        if (job) return `Em reforma para o nível ${job.toLevel} · ${fmtDuration(job.remaining)}`;
        if (c === null) return 'Nível máximo';
        const reform = visualTier(B, room.level + 1) > visualTier(B, room.level);
        return `${reform ? 'Reformar' : 'Melhorar'} para o nível ${room.level + 1} · $ ${fmtMoney(c)}${reform ? ' · acabamento novo' : ''}`;
      },
      enabled: () => { const c = roomLevelCost(B, floor, room.type, room.level); return c !== null && !upgradeJob(state, room.id) && state.money >= c; },
      why: () => { const c = roomLevelCost(B, floor, room.type, room.level); if (upgradeJob(state, room.id)) return 'A reforma já está na fila de obras.'; return c === null ? 'A sala já está no nível máximo.' : `Faltam $ ${fmtMoney(Math.ceil(c - state.money))} para melhorar.`; } });
  }
  return out;
}

let actions = [];

function render() {
  if (current.cell < 0) return renderCore();
  const { B, state } = ctx;
  const { floor, cell } = current;
  const room = roomHere();
  shownKind = kindOf(room);
  const root = el();
  root.hidden = false;
  const head = `<h2>Andar ${floor}</h2>`;
  if (!room) {
    const run = freeRun(B, state, floor, cell);
    root.innerHTML = `<h2>Andar ${floor} · vaga ${cell + 1}</h2><p>${run.end - run.start} espaços livres neste vão. Escolha a sala; ela aparece no prédio antes de pagar.</p><div class="opts"></div>` +
      `<div class="pick"><div class="place"><button type="button" class="mv" data-dir="-1" aria-label="Mover a sala um espaço para a esquerda">◀</button><span class="where"></span><button type="button" class="mv" data-dir="1" aria-label="Mover a sala um espaço para a direita">▶</button></div>` +
      `<button type="button" class="confirm" aria-disabled="true"></button></div>`;
    const opts = root.querySelector('.opts');
    for (const [type, r] of Object.entries(B.rooms)) {
      if (allowedTypes(state) && !allowedTypes(state).includes(type)) continue; // menu que cresce com o tutorial
      if (r.wip || r.basement || type === 'lobby') continue;
      if (r.cells > run.end - run.start) continue; // não cabe
      if (r.onlyFloor && r.onlyFloor !== floor) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.dataset.type = type;
      b.dataset.info = `· ${r.cells} esp.${r.height > 1 ? ` × ${r.height} andares` : ''} · ${fmtDuration(roomTime(B, state, floor, type))}`;
      b.innerHTML = `<span>${r.label} <small></small></span><b></b>`;
      b.addEventListener('click', () => {
        setSelection({ ...getSelection(), type });
        refreshOptions();
      });
      opts.append(b);
    }
    if (!opts.children.length) opts.innerHTML = '<p>Nada cabe nesse vão.</p>';
    for (const mv of root.querySelectorAll('.mv')) {
      mv.addEventListener('click', () => {
        const s = getSelection();
        if (!s) return;
        const dir = Number(mv.dataset.dir);
        const run = freeRun(B, state, s.floor, s.cell);
        let x;
        if (s.type) { // anda a sala inteira: o novo espaço de início é o da pré-visualização ± 1
          const p = previewBuild(B, state, s.floor, s.cell, s.type);
          x = Math.min(run.end - p.width, Math.max(run.start, p.x + dir));
        } else x = shiftCell(B, state, s.floor, s.cell, dir);
        setSelection({ ...s, cell: x });
        current = { floor: s.floor, cell: x };
      });
    }
    root.querySelector('.confirm').addEventListener('click', () => {
      const s = getSelection();
      if (!s?.type) return toast('Escolha primeiro a sala que vai aqui.');
      const res = buildRoom(B, state, s.floor, s.cell, s.type);
      if (res.ok) closeSheet();
      else toast(refusal(res, roomCost(B, state, s.floor, s.type), state.money));
    });
    refreshOptions();
  } else {
    root.innerHTML = `<h2>${B.rooms[room.type].label} · andar ${floor}</h2><div class="ficha">${describe(B, state, floor, room)}</div>`;
    actions = room.building ? [] : actionButtons(B, state, floor, room);
    const bar = document.createElement('div');
    bar.className = 'pick';
    if (actions.length) root.append(bar);
    for (const a of actions) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'opt';
      b.addEventListener('click', () => { if (!a.run()) toast(a.why()); });
      a.el = b;
      bar.append(b);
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
  const sel = getSelection();
  if (!sel) return;
  for (const b of el().querySelectorAll('.opt')) {
    const cost = roomCost(B, state, sel.floor, b.dataset.type);
    b.querySelector('b').textContent = `$ ${fmtMoney(cost)}`;
    const check = canBuildRoom(B, state, sel.floor, sel.cell, b.dataset.type);
    const why = lockReason(B, state, b.dataset.type) ?? (check.reason?.startsWith('Dinheiro') ? null : check.reason);
    b.querySelector('small').textContent = !check.ok && why ? `· ${why}` : b.dataset.info;
    // aria-disabled (e não disabled): o toque ainda explica por que não dá
    b.setAttribute('aria-disabled', String(!check.ok));
    b.setAttribute('aria-pressed', String(sel.type === b.dataset.type));
  }
  const confirm = el().querySelector('.confirm');
  const where = el().querySelector('.where');
  if (!sel.type) {
    confirm.textContent = 'Escolha uma sala acima';
    confirm.setAttribute('aria-disabled', 'true');
    confirm.classList.remove('ready');
    where.textContent = 'Toque no prédio para trocar a vaga';
    return;
  }
  const p = previewBuild(B, state, sel.floor, sel.cell, sel.type);
  const label = B.rooms[sel.type].label;
  const lack = p.reason?.startsWith('Dinheiro');
  confirm.textContent = p.ok || lack
    ? `Construir ${label} · $ ${fmtMoney(p.cost)} · ${fmtDuration(p.time)}`
    : (p.reason ?? 'Não dá para construir aqui.');
  confirm.setAttribute('aria-disabled', String(!p.ok));
  confirm.classList.toggle('ready', p.ok);
  where.textContent = `Espaços ${p.x + 1} a ${p.x + p.width}${p.height > 1 ? ` · ${p.height} andares` : ''}${lack ? ` · faltam $ ${fmtMoney(Math.max(1, Math.ceil(p.cost - state.money)))}` : ''}`;
}

/** Chamado a cada quadro: atualiza só o que muda, sem recriar botões (um clique não se perde). */
export function refreshSheet() {
  if (!current) return;
  const { B, state } = ctx;
  const room = roomHere();
  if (kindOf(room) !== shownKind) return render();
  if (shownKind === 'nucleo') return refreshCore();
  if (shownKind === 'vazia') return refreshOptions();
  const p = el().querySelector('.ficha');
  const text = describe(B, state, current.floor, room);
  if (p.innerHTML !== text) p.innerHTML = text;
  refreshActions();
}

export const isSheetOpen = () => !!current;
