import { describe, expect, it } from 'vitest';
import { buildFloor, buildLobby, buildRoom, canBuildLobby, canBuildRoom, collectRoom, repackTutorial } from '../src/core/actions.js';
import { advanceJobs } from '../src/core/builders.js';
import { measure } from '../src/core/metrics.js';
import { previewBuild } from '../src/core/preview.js';
import { residentCount } from '../src/core/residents.js';
import { parseSave } from '../src/core/save.js';
import { advance } from '../src/core/sim.js';
import { STEPS, WAIT_GRANT, advanceTutorial, allowedTypes, currentStep, floorButtonVisible, newTutorial, skipTutorial, tutorialActive, tutorialBlocked, tutorialFeasible } from '../src/core/tutorial.js';
import { tutorialRepack } from '../src/core/tutorial-placement.js';
import { B, addRoom, newState as base } from './helpers.js';
const newState = (over = {}) => base({ tutorial: newTutorial(), ...over });

/** Avança o jogo e o tutorial juntos, em passos de 0,25 s. */
function run(s, seconds) {
  const ev = [];
  for (let t = 0; t < seconds; t += 0.25) { advance(B, s, 0.25, {}, 0.25); const r = advanceTutorial(B, s, 0.25); if (r) ev.push(r); }
  return ev;
}

describe('tutorial', () => {
  it('começa no t1: só apartamento no menu e sem botão de andar', () => {
    const s = newState();
    expect(currentStep(s).id).toBe('t1');
    expect(allowedTypes(s)).toEqual(['apto']);
    expect(floorButtonVisible(s)).toBe(false);
  });

  it('passa por t1 a t8 jogando de verdade, com a garantia de custo', () => {
    const s = newState();
    const seen = [];
    const done = (ev) => ev.filter((e) => e.done).forEach((e) => seen.push(e.done));
    expect(buildRoom(B, s, 1, 0, 'apto').ok).toBe(true);
    done(run(s, 1)); expect(seen).toEqual(['t1']);
    run(s, 40); // a obra termina e a moeda aparece (o 1º aluguel já venceu ao entrar no t2)
    const room = s.floors[0].rooms[0];
    expect(room.stock).toBeGreaterThanOrEqual(8);
    expect(collectRoom(s, 1, room.id).ok).toBe(true);
    done(run(s, 0.5));
    done(run(s, 6)); // t3: precisa de moradores e de alguns segundos olhando
    expect(seen).toEqual(['t1', 't2', 't3']);
    // t4: mais duas obras
    buildRoom(B, s, 1, 2, 'apto'); buildRoom(B, s, 1, 4, 'kitinete');
    done(run(s, 1));
    expect(seen).toContain('t4');
    // t5: a Central exige moradores e custa 300, mais do que o jogador tem: a garantia completa
    const ev = run(s, 90);
    done(ev);
    expect(currentStep(s).id).toBe('t5');
    s.money = 0;
    let grants = ev.filter((e) => e.grant).length;
    const e2 = run(s, WAIT_GRANT + 2); grants += e2.filter((e) => e.grant).length;
    expect(e2.some((e) => e.grant)).toBe(true);
    expect(buildRoom(B, s, 1, 6, 'central').ok).toBe(true);
    done(run(s, 1));
    expect(seen).toContain('t5');
  });

  it('a garantia só completa a diferença e só depois de esperar', () => {
    const s = newState({ money: 5 });
    s.tutorial.step = 6; // t7
    expect(floorButtonVisible(s)).toBe(true);
    const cost = 70;
    expect(advanceTutorial(B, s, 5)).toBeNull();
    expect(s.money).toBe(5);
    const r = advanceTutorial(B, s, 6);
    expect(r.grant).toBe(cost - 5);
    expect(s.money).toBe(cost);
    expect(buildFloor(B, s).ok).toBe(true);
  });

  it('pular libera o menu inteiro e o botão de andar', () => {
    const s = newState();
    skipTutorial(s);
    expect(tutorialActive(s)).toBe(false);
    expect(allowedTypes(s)).toBeNull();
    expect(floorButtonVisible(s)).toBe(true);
    expect(advanceTutorial(B, s, 1)).toBeNull();
  });

  it('tem 8 passos', () => { expect(STEPS.map((x) => x.id)).toEqual(['t1','t2','t3','t4','t5','t6','t7','t8']); });
});

function completeRoute(state) {
  advanceJobs(B, state, 300);
  for (const [step, type] of [['t5', 'central'], ['t6', 'banca']]) {
    run(state, WAIT_GRANT + 2);
    expect(currentStep(state).id).toBe(step);
    const cell = Array.from({ length: B.cellsPerFloor }, (_, x) => x)
      .find((x) => canBuildRoom(B, state, 1, x, type).ok);
    expect(cell).toBeDefined();
    expect(buildRoom(B, state, 1, cell, type).ok).toBe(true);
  }
  for (const step of ['t7', 't8']) {
    run(state, WAIT_GRANT + 2);
    expect(currentStep(state).id).toBe(step);
    expect(buildFloor(B, state).ok).toBe(true);
    advanceJobs(B, state, 300);
  }
  run(state, 1);
  expect(state.floors).toHaveLength(3);
  expect(tutorialActive(state)).toBe(false);
  expect(state.tutorial.skipped).toBe(false);
}

describe('tutorial: nenhuma sequência de construção trava o jogador', () => {
  it('enumera os 84 arranjos de três apartamentos e conclui todos os aceitos', () => {
    let layouts = 0, accepted = 0;
    for (let a = 0; a <= 6; a++) for (let b = a + 2; b <= 8; b++) for (let c = b + 2; c <= 10; c++) {
      layouts++;
      const occupied = new Set([a, a + 1, b, b + 1, c, c + 1]);
      const cells = Array.from({ length: B.cellsPerFloor }, (_, x) => x);
      const hasRoute = cells.slice(0, -2).some((central) => {
        const used = [central, central + 1, central + 2];
        if (used.some((x) => occupied.has(x))) return false;
        return cells.slice(0, -1).some((x) => [x, x + 1].every((y) => !occupied.has(y) && !used.includes(y)));
      });
      const state = newState({ money: 1e6 });
      state.tutorial.step = 3;
      const bought = [a, b, c].every((x) => buildRoom(B, state, 1, x, 'apto').ok);
      expect(bought, `apartamentos em ${a}/${b}/${c}`).toBe(hasRoute);
      if (bought) {
        accepted++;
        completeRoute(state);
      }
    }
    expect(layouts).toBe(84);
    expect(accepted).toBeGreaterThan(0);
    expect(accepted).toBeLessThan(layouts);
  });

  it('todo layout alcançável do térreo ainda leva à Central e à banca', () => {
    const seen = new Set();
    const root = newState({ money: 1e9 });
    const key = (s) => s.floors[0].rooms.map((r) => `${r.type[0]}${r.x}`).sort().join(',');
    const queue = [root];
    seen.add(key(root));
    let terminal = 0;
    while (queue.length) {
      const s = queue.pop();
      let moved = false;
      for (const type of ['apto', 'kitinete']) {
        for (let cell = 0; cell < B.cellsPerFloor; cell++) {
          if (!canBuildRoom(B, s, 1, cell, type).ok) continue;
          moved = true;
          const n = structuredClone(s);
          buildRoom(B, n, 1, cell, type);
          n.jobs = []; for (const r of n.floors[0].rooms) r.building = false;
          const k = key(n);
          if (!seen.has(k)) { seen.add(k); queue.push(n); }
        }
      }
      expect(tutorialFeasible(B, s)).toBe(true);
      if (!moved) {
        terminal++;
        // sem mais jogadas de moradia: tem de caber a Central e a banca, com moradores de sobra
        expect(residentCount(B, s)).toBeGreaterThanOrEqual(B.rooms.central.unlock.residents);
        const t = structuredClone(s);
        t.tutorial.step = 3;
        completeRoute(t);
      }
    }
    expect(seen.size).toBeGreaterThan(100);
    expect(terminal).toBeGreaterThan(0);
  });
  it('recusa, com motivo, a moradia que tiraria o lugar da Central e da banca', () => {
    const s = newState({ money: 1e6 });
    for (const x of [0, 2, 4]) expect(buildRoom(B, s, 1, x, 'apto').ok).toBe(true); // 6 espaços, sobram 6
    const r = canBuildRoom(B, s, 1, 6, 'apto'); // sobrariam 4: não cabe Central (3) + banca (2)
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/Central/);
    expect(canBuildRoom(B, s, 1, 6, 'kitinete').ok).toBe(true); // sobrariam 5: cabe
  });

  it('recusa a Central no meio do último vão, inclusive na prévia', () => {
    const s = newState({ money: 1e6 });
    for (const x of [0, 2, 4]) addRoom(s, 1, 'apto', x);
    expect(buildRoom(B, s, 1, 6, 'kitinete').ok).toBe(true);
    s.tutorial.step = 4;
    expect(previewBuild(B, s, 1, 8, 'central')).toMatchObject({ x: 8, ok: false, reason: expect.stringMatching(/Banca/) });
    expect(buildRoom(B, s, 1, 8, 'central').ok).toBe(false);
    expect(buildRoom(B, s, 1, 7, 'central').ok).toBe(true);
    expect(buildRoom(B, s, 1, 10, 'banca').ok).toBe(true);
  });

  it('carrega 2/6/10, confirma o encaixe gratuito e conclui o tutorial até instalar o Lobby', () => {
    const saved = newState({ money: 0 });
    saved.tutorial.step = 3;
    addRoom(saved, 1, 'apto', 2, { stock: 21, stockOff: 5, level: 2 });
    addRoom(saved, 1, 'apto', 6, { stock: 13 });
    const room = addRoom(saved, 1, 'apto', 10, { building: true });
    saved.jobs.push({ id: saved.nextJobId++, kind: 'room', floor: 1, roomId: room.id, remaining: 4, total: 6 });
    const s = parseSave(B, JSON.stringify(saved));
    expect(tutorialBlocked(B, s)).toBe(true);
    expect(advanceTutorial(B, s, 1)).toBeNull();
    const before = structuredClone(s);
    const preview = tutorialRepack(B, s);
    expect(preview.length).toBeGreaterThan(0);
    expect(s).toEqual(before);
    expect(repackTutorial(B, s, []).ok).toBe(false);
    expect(s).toEqual(before);
    expect(repackTutorial(B, s, preview).ok).toBe(true);
    for (const move of preview) before.floors[0].rooms.find((r) => r.id === move.id).x = move.to;
    expect(s).toEqual(before);
    expect(tutorialBlocked(B, s)).toBe(false);
    expect(repackTutorial(B, s, preview).ok).toBe(false);
    completeRoute(s);
    expect(canBuildLobby(B, s).reason).toMatch(/10 moradores/);
    s.money = 1e6;
    expect(buildRoom(B, s, 2, 0, 'apto').ok).toBe(true);
    expect(buildRoom(B, s, 2, 2, 'apto').ok).toBe(true);
    advanceJobs(B, s, 300);
    s.resident.level = 1;
    expect(canBuildLobby(B, s).reason).toMatch(/nível 2/);
    s.resident.level = 2;
    const ground = structuredClone(s.floors[0]);
    const cash = s.money;
    expect(buildLobby(B, s).ok).toBe(true);
    expect(buildLobby(B, s).ok).toBe(false);
    expect(s.money).toBe(cash - B.rooms.lobby.baseCost);
    expect(s.floors[0]).toEqual(ground);
    expect(measure(B, s, 'sala:lobby')).toBe(0);
    const reloaded = parseSave(B, JSON.stringify(s));
    expect(reloaded.jobs).toEqual(s.jobs);
    advanceJobs(B, reloaded, B.rooms.lobby.baseTime);
    expect(measure(B, reloaded, 'sala:lobby')).toBe(1);
    expect(reloaded.floors[0]).toEqual(ground);
    expect(canBuildLobby(B, reloaded).ok).toBe(false);
  });

  it('mantém a opção de pular quando a área é insuficiente mesmo reorganizando', () => {
    const s = newState();
    for (const x of [0, 2, 4, 6, 8]) addRoom(s, 1, 'apto', x);
    expect(tutorialRepack(B, s)).toBeNull();
    expect(advanceTutorial(B, s, 0.25)).toBeNull();
    expect(tutorialActive(s)).toBe(true);
    skipTutorial(s);
    expect(tutorialActive(s)).toBe(false);
  });

  it('converte o Lobby antigo em obra do acesso mantendo a posição na fila', () => {
    const saved = base();
    saved.floors.push({ rooms: [] });
    const lobby = addRoom(saved, 2, 'lobby', 1, { building: true });
    const job = { id: saved.nextJobId++, kind: 'room', floor: 2, roomId: lobby.id, remaining: 12, total: 40 };
    saved.jobs.push(job);
    const s = parseSave(B, JSON.stringify(saved));
    expect(s.floors[1].rooms).toEqual([]);
    expect(s.lobby).toMatchObject({ id: lobby.id, building: true });
    expect(s.jobs).toEqual([{ ...job, kind: 'lobby', floor: 1 }]);
    advanceJobs(B, s, job.remaining);
    expect(s.lobby.building).toBe(false);
  });
});
