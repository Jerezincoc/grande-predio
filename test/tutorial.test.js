import { describe, expect, it } from 'vitest';
import { buildFloor, buildRoom, collectRoom } from '../src/core/actions.js';
import * as canBuild from '../src/core/actions.js';
import { residentCount } from '../src/core/residents.js';
import { advance } from '../src/core/sim.js';
import { STEPS, WAIT_GRANT, advanceTutorial, allowedTypes, currentStep, floorButtonVisible, skipTutorial, tutorialActive, tutorialFeasible } from '../src/core/tutorial.js';
import { B, addRoom, newState as base } from './helpers.js';
import { newTutorial } from '../src/core/tutorial.js';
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

describe('tutorial: nenhuma sequência de construção trava o jogador', () => {
  it('todo layout alcançável do térreo ainda leva à Central e à banca', () => {
    const { canBuildRoom } = canBuild;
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
        let placed = 0;
        for (const type of ['central', 'banca']) {
          for (let c = 0; c < B.cellsPerFloor; c++) if (canBuildRoom(B, t, 1, c, type).ok) { buildRoom(B, t, 1, c, type); t.jobs = []; for (const r of t.floors[0].rooms) r.building = false; placed++; break; }
        }
        expect(placed).toBe(2);
      }
    }
    expect(seen.size).toBeGreaterThan(100);
    expect(terminal).toBeGreaterThan(0);
  });
  it('recusa, com motivo, a moradia que tiraria o lugar da Central e da banca', () => {
    const s = newState({ money: 1e6 });
    for (const x of [0, 2, 4]) expect(buildRoom(B, s, 1, x, 'apto').ok).toBe(true); // 6 espaços, sobram 6
    const r = canBuild.canBuildRoom(B, s, 1, 6, 'apto'); // sobrariam 4: não cabe Central (3) + banca (2)
    expect(r.ok).toBe(false);
    expect(r.reason).toMatch(/Central/);
    expect(canBuild.canBuildRoom(B, s, 1, 6, 'kitinete').ok).toBe(true); // sobrariam 5: cabe
  });
  it('save travado de antes: o jogo libera o tutorial em vez de prender o jogador', () => {
    const s = newState();
    for (const x of [0, 2, 4, 6, 8]) addRoom(s, 1, 'apto', x, { building: false }); // sobra 1 espaço, cabe nenhuma Central
    const ev = advanceTutorial(B, s, 0.25);
    expect(ev?.stuck).toBe(true);
    expect(tutorialActive(s)).toBe(false);
  });
});
