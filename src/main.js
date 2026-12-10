import { buildFloor, collectRoom } from './core/actions.js';
import { BALANCE as B } from './core/balance.js';
import { applyOffline } from './core/offline.js';
import { quarantinedSaves } from './core/save.js';
import { safeStorage } from './core/storage.js';
import { openSaveStorage } from './save-storage.js';
import { saveSession } from './save-session.js';
import { registerPwa } from './pwa.js';
import { advance, tick } from './core/sim.js';
import { createState } from './core/state.js';
import { collection, incomePerSecond } from './core/econ.js';
import { unlockedTypes } from './core/residents.js';
import { floorCost } from './core/econ.js';
import { fmtMoney } from './core/format.js';
import { visualTier } from './core/econ.js';
import { drawBuilding, hitTest, maxCam, spaceRect, coinRect, coinVisible } from './render/building.js';
import { advanceTutorial } from './core/tutorial.js';
import { drawHint, updateMural } from './ui/mural.js';
import { getSelection, selectionRevision } from './ui/selection.js';
import { bindKeyboard, drawCursor } from './ui/keyboard.js';
import { baseFloorOf, roomAt } from './core/grid.js';
import { drawSelection, roomRect } from './render/selection.js';
import { drawRings } from './render/rings.js';
import { loadPrefs } from './core/prefs.js';
import { diffAway, snapshot } from './core/away.js';
import { applyPrefs, bindMenu, isMotionReduced, showAway } from './ui/menu.js';
import { bindInput } from './ui/input.js';
import { closeSheet, isSheetOpen, openSheet, refreshSheet } from './ui/sheet.js';
import { floatText, toast, updateHud } from './ui/hud.js';
import { phaseOf } from './core/clock.js';
import { updateMissions } from './core/missions.js';
import { gameView } from './core/view.js';
import { bindPredio, renderPredio } from './ui/predio.js';
import { diffState, emit, on } from './events.js';
import { camShake, fx, drawFx, jiggle, update as updateFx, wireFx } from './fx/fx.js';
import { initAudio, play, onChange, engine, setMuted } from './audio/index.js';
import { wireAudio } from './audio/wire.js';

const STEP = 0.25; // passo fixo da simulação, em segundos de jogo
const params = new URLSearchParams(location.search);
const SPEED = Math.max(0, Number(params.get('speed')) || 1); // ?speed=20 acelera o jogo para testar

// ----- estado: carrega o save e aplica o tempo offline
const local = safeStorage();
const saveError = 'Não estou conseguindo salvar neste navegador. Seu progresso vale só enquanto a aba estiver aberta.';
let warnedSave = false;
function warnSave(message) {
  if (warnedSave) return;
  warnedSave = true;
  toast(message, 8000);
}
const storage = await openSaveStorage(local, window, () => warnSave(saveError));
const saveConflict = document.getElementById('save-conflict');
const session = saveSession(B, storage, window, () => { saveConflict.hidden = false; });
let state = session.initial ?? createState(B);
let simWall = Date.now(); // relógio real até onde o estado está simulado (é isto que se grava como savedAt)
const STALL = 1; // segundos sem quadro: a aba ficou escondida ou travou, o tempo é creditado como ausência
const prefs = loadPrefs(local);
applyPrefs(prefs);
function catchUp(seconds) {
  if (seconds < B.offline.minSeconds) { advance(B, state, seconds, undefined, 1); return; } // pausa curta: simula normal
  const before = snapshot(state);
  const r = applyOffline(B, state, seconds);
  if (!r) return;
  if (r.seconds >= 60) showAway(diffAway(before, snapshot(state), r));
  else toast(`Enquanto você estava fora: +$ ${fmtMoney(r.earned)}`);
}
if (state.savedAt) catchUp((Date.now() - state.savedAt) / 1000);
simWall = Date.now();

// ----- tela
const canvas = document.getElementById('view');
const ctx = canvas.getContext('2d');
const view = { w: 0, h: 0, cam: 0, scale: 1 };

function resize() {
  const dpr = window.devicePixelRatio || 1;
  const cssW = canvas.clientWidth, cssH = canvas.clientHeight;
  // escala inteira em pixels do dispositivo; o prédio tem ~248 px de largura lógica
  const S = Math.max(1, Math.floor((cssW * dpr) / 260));
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);
  view.scale = S / dpr; // px lógicos -> px CSS
  view.w = Math.floor(canvas.width / S);
  view.h = Math.floor(canvas.height / S);
  view.devScale = S;
}
new ResizeObserver(resize).observe(canvas); // também quando o painel inferior abre e fecha
resize();

const clampCam = () => (view.cam = Math.min(Math.max(0, view.cam), maxCam(B, state, view)));
bindInput(canvas, {
  getScale: () => view.scale,
  onScroll: (dy) => { view.cam += dy; clampCam(); },
  onTap: (lx, ly) => {
    const hit = hitTest(B, state, view, lx, ly);
    // coleta só no toque na moeda visível (mesma condição e área do desenho); no resto da sala abre a ficha
    const cr = hit?.room && coinVisible(B, hit.room, hit.floor) ? coinRect(B, state, view, hit.floor, hit.room) : null;
    if (cr && lx >= cr.x && lx < cr.x + cr.w && ly >= cr.y && ly < cr.y + cr.h) {
      const got = collectRoom(state, hit.floor, hit.room.id);
      if (got.ok) { floatText(`+$ ${fmtMoney(got.amount)}`, lx * view.scale, ly * view.scale); emit('collect', { amount: got.amount, floor: hit.floor, id: hit.room.id }); }
    }
    if (hit) {
      emit(hit.room ? 'tapRoom' : 'uiOpen', hit.room ? { type: hit.room.type, building: !!hit.room.building } : {});
      openSheet(B, state, hit.floor, hit.cell);
    } else { closeSheet(); emit('uiClose'); }
  },
});

// teclado: Enter abre o mesmo que o toque abriria
bindKeyboard(canvas, {
  getCtx: () => ({ B, state, view }),
  isOpen: isSheetOpen,
  close: () => { closeSheet(); emit('uiClose'); },
  status: document.getElementById('kbd-status'),
  open: (floor, cell) => {
    const room = cell >= 0 ? roomAt(B, state, floor, cell) : null;
    emit(room ? 'tapRoom' : 'uiOpen', room ? { type: room.type, building: !!room.building } : {});
    openSheet(B, state, room ? baseFloorOf(state, room) : floor, room ? room.x : cell, { focus: true });
  },
});

document.getElementById('btn-floor').addEventListener('click', () => {
  const r = buildFloor(B, state);
  if (!r.ok) toast(r.reason?.startsWith('Dinheiro') ? `Faltam $ ${fmtMoney(Math.max(1, Math.ceil(floorCost(B, state.floors.length + 1) - state.money)))} para o andar.` : r.reason);
});

// sala melhorada: texto sobe da própria sala
on('levelUp', ({ floor, id, level }) => {
  const reform = visualTier(B, level) > visualTier(B, level - 1);
  const room = state.floors[floor - 1]?.rooms.find((r) => r.id === id);
  if (!room) return;
  const r = spaceRect(B, state, view, floor, room.x, B.rooms[room.type].cells);
  floatText(reform ? `REFORMA! NÍVEL ${level}` : `NÍVEL ${level}`, (r.x + r.w / 2) * view.scale, r.y * view.scale);
});

// ----- som: o contexto nasce no primeiro toque; botão e tecla M silenciam
initAudio({ storage: local, getPhase: () => phaseOf(B, state.time) });
wireAudio();
wireFx(() => ({ B, state, view }));
fx.lite = () => engine.settings.lite;
const muteBtn = document.getElementById('btn-mute');
const paintMute = () => {
  const m = engine.settings.muted;
  muteBtn.setAttribute('aria-pressed', String(m));
  muteBtn.textContent = m ? 'Som: mudo' : 'Som: ligado';
};
paintMute();
onChange(paintMute);
muteBtn.addEventListener('click', () => { setMuted(!engine.settings.muted); if (!engine.settings.muted) setTimeout(() => play('ui.ligar'), 80); });
window.addEventListener('keydown', (e) => { if (e.key === 'm' || e.key === 'M') muteBtn.click(); });
document.addEventListener('click', (e) => { if (e.target.closest('button') && e.target !== muteBtn) play('ui.click'); }, true);

// ----- salvar
const persist = () => {
  const status = session.persist(state, simWall);
  if (status === 'temporary') warnSave('Este navegador não guarda o progresso: ele vale só nesta aba, enquanto ela estiver aberta.');
  if (status === 'failed') warnSave(saveError);
  if (status === 'ok') warnedSave = false;
  return status;
};
function replaceState(next, time) {
  state = next;
  simWall = time;
  known = new Set(unlockedTypes(B, state));
  view.cam = 0;
  acc = 0;
  snap = null;
  closeSheet();
}
bindMenu({
  prefs, storage: local, toast, getState: () => state, saveNow: persist, lastSavedAt: () => state.savedAt,
  hasConflict: () => session.conflict,
  exportSave: () => JSON.stringify({ ...state, savedAt: simWall }, null, 2),
  getQuarantine: () => quarantinedSaves(B, storage),
  importSave(text, accept) {
    const time = Date.now();
    const result = session.importSave(text, time, state.rev, accept);
    if (result.status === 'ok' || result.status === 'temporary') replaceState(result.state, time);
    return result.status;
  },
  wipe() {
    const status = session.wipe();
    if (status === 'ok') replaceState(createState(B), Date.now());
    return status;
  },
});
bindPredio({ B, getState: () => state, toast });
setInterval(persist, B.save.intervalSeconds * 1000);
window.addEventListener('pagehide', persist);
document.addEventListener('visibilitychange', () => { if (document.hidden) persist(); }); // ao voltar, o 1º quadro vê o intervalo e credita a ausência

// ----- avisos de salas novas liberadas pelos moradores
let known = new Set(unlockedTypes(B, state));
function checkUnlocks() {
  for (const t of unlockedTypes(B, state)) {
    if (known.has(t)) continue;
    known.add(t);
    toast(t === 'lobby' ? 'Lobby liberado no acesso do térreo.' : `Nova sala liberada: ${B.rooms[t].label}`);
  }
}

// Ao escolher uma vaga o painel de baixo cobre parte do prédio: rola a câmera até a vaga ficar à vista.
let seenSel = -1, seenH = 0;
function keepSelectionInView() {
  const sel = getSelection();
  if (!sel) { seenSel = selectionRevision(); return; }
  if (seenSel === selectionRevision() && seenH === view.h) return;
  seenSel = selectionRevision(); seenH = view.h;
  const r = roomRect(B, state, view, sel.floor, sel.cell, 1, B.rooms[sel.type]?.height ?? 1);
  const margin = 16;
  if (r.y < margin) view.cam += margin - r.y; // cam maior mostra as partes de cima do prédio
  else if (r.y + r.h > view.h - margin) view.cam -= r.y + r.h - (view.h - margin);
  clampCam();
}

// ----- laço: simulação em passo fixo, desenho a cada quadro
let predioT = 0;
let prev = performance.now(), acc = 0, snap = null, coinT = 0, workT = 0;
function frame(now) {
  const dt = Math.min((now - prev) / 1000, 0.5);
  prev = now;
  const wall = Date.now();
  const gap = (wall - simWall) / 1000;
  if (gap > STALL && SPEED === 1) { catchUp(gap); acc = 0; } // aba escondida/congelada: nada se perde
  else { acc += dt * SPEED; for (let i = 0; acc >= STEP && i < 400; i++, acc -= STEP) tick(B, state, STEP); }
  simWall = wall;
  const tut = advanceTutorial(B, state, dt * SPEED);
  if (tut?.done) { closeSheet(); toast(tut.last ? 'Prédio de pé. A obra agora é sua, no seu ritmo.' : 'Feito. Próxima do mural.', 2500); }
  if (tut?.grant) toast(`A administração completou $ ${fmtMoney(Math.ceil(tut.grant))} para você seguir.`, 3500);
  clampCam();
  checkUnlocks();
  for (const m of updateMissions(B, state)) { toast(`Missão cumprida: ${m.titulo}${m.gems ? ` · +${m.gems} ${m.gems > 1 ? 'gemas' : 'gema'}` : ''}`, 3500); emit('missionDone', m); }

  // eventos para som e efeitos (comparando o estado), com ritmo em tempo real
  const phase = phaseOf(B, state.time);
  snap = diffState(snap, state, phase);
  if (now - coinT > 1800 && collection(B, state).auto.size > 0 && incomePerSecond(B, state, phase) > 0) { coinT = now; emit('coins', { phase }); }
  if (now - workT > 700 && state.jobs.length) { workT = now; emit('workTick', {}); }

  updateFx(dt);
  const [sx, sy] = isMotionReduced() ? [0, 0] : camShake();
  ctx.setTransform(view.devScale, 0, 0, view.devScale, sx * view.devScale, sy * view.devScale);
  ctx.imageSmoothingEnabled = false;
  const calm = isMotionReduced();
  const tNow = calm ? 0 : now / 1000;
  drawBuilding(ctx, B, state, view, tNow, (kind, id) => (calm ? [0, 0] : jiggle(state, kind, id, now / 1000)));
  drawRings(ctx, B, state, view, tNow);
  keepSelectionInView();
  const selection = getSelection();
  if (selection) drawSelection(ctx, B, state, view, selection, tNow);
  drawHint(ctx, B, state, view, tNow, !!selection);
  drawCursor(ctx, B, state, view, tNow);
  fx.reduced = calm; // a opção do menu vale também para partículas e tremida
  drawFx(ctx, B, state, view);
  updateMural(B, state, onTutorialRepack);
  updateHud(B, state);
  if (now - predioT > 500) { predioT = now; renderPredio(B, state); }
  refreshSheet();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

function onTutorialRepack() {
  closeSheet();
  persist();
  toast('Térreo reorganizado. O tutorial pode continuar.');
}

// gancho de depuração: window.__jogo no console
window.__jogo = { get state() { return state; }, B, view, canvas, emit, get api() { return gameView(B, state); } };

// ----- PWA: cache offline (só no build; no `vite dev` o service worker atrapalharia)
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  registerPwa(navigator.serviceWorker, `${import.meta.env.BASE_URL}sw.js`, document.getElementById('pwa-update'), async () => {
    await storage.flush();
    location.reload();
  }, persist);
}
