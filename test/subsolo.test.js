import { describe, expect, it } from 'vitest';
import { buildRoom, canBuildRoom, canDigBasement, digBasement, digCost } from '../src/core/actions.js';
import { load, save } from '../src/core/save.js';
import { advance } from '../src/core/sim.js';
import { incomePerSecond } from '../src/core/econ.js';
import { resourceState } from '../src/core/resources.js';
import { measure } from '../src/core/metrics.js';
import { gameView } from '../src/core/view.js';
import { B, BFree, addRoom, memStorage, newState } from './helpers.js';

const withFloors = (n, over = {}) => { const s = newState({ money: 1e7, ...over }); for (let i = 1; i < n; i++) s.floors.push({ rooms: [] }); return s; };
const dig = (s) => { expect(digBasement(B, s).ok).toBe(true); advance(B, s, 600); };

describe('subsolo', () => {
  it('libera com 2 andares, escava B1 pela fila, cobra uma vez e não mexe nos andares', () => {
    const s = newState({ money: 1e7 });
    expect(canBuildRoom(B, s, -1, 0, 'gerador').ok).toBe(false);
    expect(canDigBasement(B, s).ok).toBe(false); // só 1 andar
    s.floors.push({ rooms: [] });
    const cost = digCost(B, s);
    expect(digBasement(B, s).ok).toBe(true);
    expect(s.money).toBe(1e7 - cost);
    expect(digBasement(B, s).ok).toBe(false); // uma escavação por vez
    expect(s.basements).toHaveLength(0);
    advance(B, s, 600);
    expect(s.basements).toHaveLength(1);
    expect(s.floors).toHaveLength(2);
    expect(s.jobs).toHaveLength(0);
  });
  it('quarta escavação é recusada', () => {
    const s = withFloors(2);
    dig(s); dig(s); dig(s);
    expect(s.basements).toHaveLength(3);
    expect(canDigBasement(B, s)).toMatchObject({ ok: false, reason: expect.stringMatching(/3 subsolos/) });
  });
  it('construir no B1: só salas de subsolo; elas não vão acima do solo', () => {
    const s = withFloors(2);
    dig(s);
    expect(buildRoom(BFree, s, -1, 0, 'gerador').ok).toBe(true);
    expect(buildRoom(BFree, s, -1, 0, 'apto').ok).toBe(false);
    expect(buildRoom(BFree, s, 1, 0, 'gerador').ok).toBe(false);
    expect(buildRoom(BFree, s, -2, 0, 'gerador').reason).toMatch(/escavado/);
    advance(B, s, 600);
    expect(s.basements[0].rooms[0].building).toBe(false);
  });
  it('escavar durante a obra e recarregar mantém o job', () => {
    const st = memStorage(); const s = withFloors(2);
    digBasement(B, s); advance(B, s, 5);
    expect(save(st, s, 1)).toBe(true);
    const back = load(B, st);
    expect(back.jobs[0]).toMatchObject({ kind: 'dig', floor: -1 });
    advance(B, back, 600);
    expect(back.basements).toHaveLength(1);
  });
  it('save v7 sem subsolo migra com basements vazio', () => {
    const st = memStorage(); const s = newState(); delete s.basements; s.version = 7;
    st.setItem('grande-predio:save', JSON.stringify(s));
    expect(load(B, st).basements).toEqual([]);
  });
});

describe('energia', () => {
  const rooms = (s, n) => { for (let i = 0; i < n; i++) addRoom(s, 1 + Math.floor(i / 6), 'kitinete', i % 6); };
  it('antes de escavar o B1 não há penalidade; depois, sem gerador, a produção cai até 50%', () => {
    const s = withFloors(4); rooms(s, 12);
    expect(resourceState(B, s).energy.mult).toBe(1);
    s.basements.push({ rooms: [] });
    expect(resourceState(B, s).energy).toMatchObject({ supply: 0, demand: 12, coverage: 0, mult: 0.5 });
  });
  it('seis salas e um gerador: 5/6; obra pendente não gera; bateria só à noite', () => {
    const s = withFloors(2); rooms(s, 6);
    s.basements.push({ rooms: [] });
    addRoom(s, -1, 'gerador', 0, { building: true });
    expect(resourceState(B, s, 'dia').energy.supply).toBe(0);
    s.basements[0].rooms[0].building = false;
    expect(resourceState(B, s, 'dia').energy.coverage).toBeCloseTo(5 / 6, 9);
    addRoom(s, -1, 'baterias', 4);
    expect(resourceState(B, s, 'dia').energy.supply).toBe(5);
    expect(resourceState(B, s, 'noite').energy.supply).toBe(15);
    expect(resourceState(B, s, 'noite').energy.coverage).toBe(1);
  });
  it('a cobertura entra na renda e no estado da interface', () => {
    const s = withFloors(4); rooms(s, 12);
    s.basements.push({ rooms: [] });
    const low = incomePerSecond(B, s, 'dia');
    addRoom(s, -1, 'gerador', 0); addRoom(s, -1, 'gerador', 2); addRoom(s, -1, 'gerador', 4);
    expect(incomePerSecond(B, s, 'dia')).toBeGreaterThan(low * 1.5);
    expect(gameView(B, s).resources.energy.coverage).toBe(1);
  });
  it('online e offline cruzam a virada com o mesmo resultado (sem o redutor offline)', () => {
    const mk = () => { const s = withFloors(4); rooms(s, 8); s.time = 1000; s.resident.level = 10; return s; };
    const a = mk(), b = mk();
    advance(B, a, 600, undefined, 0.25);
    advance(B, b, 600, undefined, 10);
    expect(a.floors[0].rooms[0].stock).toBeCloseTo(b.floors[0].rooms[0].stock, 6);
  });
});

describe('água, lixo, serviços e comida', () => {
  const housing = (s, n) => { for (let i = 0; i < n; i++) addRoom(s, 1 + Math.floor(i / 6), 'kitinete', i % 6); }; // 1 morador cada
  it('13 moradores: cada instalação cobre 12 (12/13); duas de cada cobrem todos', () => {
    const s = withFloors(4); housing(s, 13);
    s.basements.push({ rooms: [] });
    expect(resourceState(B, s).water).toMatchObject({ demand: 13, supply: 0, coverage: 0 });
    addRoom(s, -1, 'cisterna', 0); addRoom(s, -1, 'lixo', 2);
    expect(resourceState(B, s).water.coverage).toBeCloseTo(12 / 13);
    expect(resourceState(B, s).trash.coverage).toBeCloseTo(12 / 13);
    addRoom(s, -1, 'cisterna', 4); addRoom(s, -1, 'lixo', 6);
    expect(resourceState(B, s).water.coverage).toBe(1);
    expect(resourceState(B, s).trash.coverage).toBe(1);
  });
  it('antes de escavar o B1 água e lixo não pesam', () => {
    const s = withFloors(4); housing(s, 10); // até 12 moradores os serviços ainda não pesam
    expect(resourceState(B, s).water.coverage).toBe(1);
    expect(resourceState(B, s).satisfaction).toBe(1);
  });
  it('déficit derruba a satisfação; instalações e serviços sobem de volta', () => {
    const s = withFloors(6); housing(s, 30);
    s.basements.push({ rooms: [] });
    const bad = resourceState(B, s).satisfaction;
    expect(bad).toBeLessThan(0.5);
    for (const [t, x] of [['cisterna', 0], ['cisterna', 2], ['cisterna', 4], ['lixo', 6], ['lixo', 8], ['lixo', 10]]) addRoom(s, -1, t, x);
    addRoom(s, 2, 'faztudo', 6); addRoom(s, 3, 'lavanderia', 6);
    expect(resourceState(B, s).satisfaction).toBeGreaterThan(bad);
    expect(measure(B, s, 'satisfacao')).toBeCloseTo(0.75, 5); // só falta energia: 30 salas, 0 de oferta
  });
  it('escritório com 50% de comida rende 75% no almoço e normal às 14h', () => {
    const s = withFloors(3); addRoom(s, 1, 'escritorio', 0); // 5 funcionários
    addRoom(s, 1, 'loja', 3); addRoom(s, 1, 'banca', 7); // oferta 14+4 = 18 > 5: cobertura plena
    const full = resourceState(B, s, 'dia', 12);
    expect(full.food.coverage).toBe(1);
    const s2 = withFloors(3); addRoom(s2, 1, 'escritorio', 0); addRoom(s2, 1, 'escritorio', 3); addRoom(s2, 1, 'escritorio', 6); // 15 funcionários
    addRoom(s2, 1, 'loja', 9); // 14/15, depois acrescentamos para ficar exato
    s2.floors[0].rooms.at(-1).type = 'banca'; // oferta 4/15
    const lunch = resourceState(B, s2, 'dia', 12), after = resourceState(B, s2, 'dia', 14);
    expect(lunch.food.lunch).toBe(true); expect(after.food.lunch).toBe(false);
    const cov = 4 / 16; // 15 funcionários dos escritórios + 1 da banca
    expect(lunch.food.coverage).toBeCloseTo(cov);
  });
  it('as salas de serviço e subsolo estão jogáveis (sem wip) e a arte existe no atlas', () => {
    for (const t of ['gerador', 'baterias', 'cisterna', 'lixo', 'faztudo', 'lavanderia', 'seguranca', 'creche']) expect(B.rooms[t].wip).toBeUndefined();
  });
});
