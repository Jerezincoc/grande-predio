import { describe, expect, it } from 'vitest';
import { upgradeRoom } from '../src/core/actions.js';
import { buildRoom } from '../src/core/actions.js';
import { applyOffline } from '../src/core/offline.js';
import { updateMissions } from '../src/core/missions.js';
import { RESOURCES, resourceState, productionMult } from '../src/core/resources.js';
import { advance } from '../src/core/sim.js';
import { roomIncome } from '../src/core/econ.js';
import { B, addRoom, newState } from './helpers.js';

const fresh = (over = {}) => newState({ shop: { queue: 0, deposit: 0 }, ...over });
const withFloors = (n, over = {}) => { const s = fresh({ money: 1e7, ...over }); for (let i = 1; i < n; i++) s.floors.push({ rooms: [] }); return s; };

describe('revisão: renda e obras', () => {
  it('sala pronta exatamente no fim da obra de 6 s ainda não tem estoque', () => {
    const s = fresh();
    buildRoom(B, s, 1, 0, 'apto');
    advance(B, s, 6, undefined, 6);
    expect(s.floors[0].rooms[0].building).toBe(false);
    expect(s.floors[0].rooms[0].stock).toBeCloseTo(0, 9);
  });
  it('apartamento com obra de 6 s e 20 s offline guarda $ 2,80 à taxa reduzida', () => {
    const s = fresh();
    buildRoom(B, s, 1, 0, 'apto');
    applyOffline(B, s, 20);
    expect(s.floors[0].rooms[0].stock).toBeCloseTo(2.8, 6);
  });
  it('reforma mantém a taxa anterior até a entrega e paga a nova só depois (1 s + 1 s)', () => {
    const s = fresh({ money: 1e6 });
    const r = addRoom(s, 1, 'apto', 0);
    const res = upgradeRoom(B, s, 1, r.id);
    expect(res.ok).toBe(true);
    s.jobs[0].remaining = 1; // falta 1 s
    advance(B, s, 2, undefined, 2); // um passo de 2 s atravessa a entrega
    const bonus = 1 + B.residents.incomeBonusPerLevel * (s.resident.level - 1);
    const old = roomIncome(B, 'apto', 1, 'dia', bonus, 1), nw = roomIncome(B, 'apto', 1, 'dia', bonus, 2);
    expect(r.level).toBe(2);
    expect(r.stock).toBeCloseTo(old + nw, 6);
  });
  it('o resultado não depende do tamanho do passo quando um gerador termina no meio dele', () => {
    const mk = () => {
      const s = withFloors(4); s.resident.level = 10;
      for (let i = 0; i < 18; i++) addRoom(s, 1 + Math.floor(i / 6), 'kitinete', i % 6);
      s.basements.push({ rooms: [] });
      buildRoom(B, s, -1, 0, 'gerador'); // termina no meio dos 30 s
      s.jobs[0].remaining = 7; s.jobs[0].total = 7;
      return s;
    };
    const stocks = [0.25, 1, 10, 30].map((step) => { const s = mk(); advance(B, s, 30, undefined, step); return s.floors[0].rooms[0].stock; });
    for (const v of stocks) expect(v).toBeCloseTo(stocks[0], 6);
    expect(stocks[0]).toBeGreaterThan(0);
  });
});

describe('revisão: elevador e missões', () => {
  it('1º apartamento, 1ª coleta e cabine pronta no retorno offline pagam 2 gemas, uma vez', () => {
    const s = fresh();
    addRoom(s, 1, 'apto', 0); s.floors.push({ rooms: [] });
    s.stats.collects = 1;
    s.elevators = 1;
    const r = applyOffline(B, s, 120);
    expect(r.missions.find((m) => m.id === 'o07')?.gems).toBe(2);
    const g = s.gems;
    updateMissions(B, s);
    expect(s.gems).toBe(g);
  });
  it('o teto de cabines cobre as missões de elevador (até 20)', () => {
    expect(B.elevator.maxCabins).toBeGreaterThanOrEqual(20);
  });
});

describe('revisão: recursos com os parâmetros da especificação', () => {
  const spec = (fn) => {
    const keep = { base: RESOURCES.energy.baseSupply, free: [RESOURCES.water.freeResidents, RESOURCES.trash.freeResidents] };
    RESOURCES.energy.baseSupply = 0; RESOURCES.water.freeResidents = 0; RESOURCES.trash.freeResidents = 0;
    const Bs = structuredClone(B); Bs.basement.serviceMult = 1;
    try { fn(Bs); } finally { RESOURCES.energy.baseSupply = keep.base; [RESOURCES.water.freeResidents, RESOURCES.trash.freeResidents] = keep.free; }
  };
  it('seis salas e um gerador: 5/6 (ligação da cidade 0 e bônus de subsolo 1)', () => {
    spec((Bs) => {
      const s = withFloors(2);
      for (let i = 0; i < 6; i++) addRoom(s, 1, 'kitinete', i);
      s.basements.push({ rooms: [] }); addRoom(s, -1, 'gerador', 0);
      expect(resourceState(Bs, s, 'dia').energy.coverage).toBeCloseTo(5 / 6, 9);
      addRoom(s, -1, 'baterias', 4);
      expect(resourceState(Bs, s, 'noite').energy.coverage).toBe(1);
    });
  });
  it('13 moradores com uma cisterna e uma coleta de lixo: 12/13; duas de cada cobrem', () => {
    spec((Bs) => {
      const s = withFloors(3);
      for (let i = 0; i < 13; i++) addRoom(s, 1 + Math.floor(i / 6), 'kitinete', i % 6);
      s.basements.push({ rooms: [] });
      addRoom(s, -1, 'cisterna', 0); addRoom(s, -1, 'lixo', 2);
      expect(resourceState(Bs, s).water.coverage).toBeCloseTo(12 / 13, 9);
      expect(resourceState(Bs, s).trash.coverage).toBeCloseTo(12 / 13, 9);
      addRoom(s, -1, 'cisterna', 4); addRoom(s, -1, 'lixo', 6);
      expect(resourceState(Bs, s).water.coverage).toBe(1);
    });
  });
});

describe('revisão: almoço', () => {
  it('escritório com 50% de comida rende 75% das 11h às 14h e volta ao normal às 14h', () => {
    const keep = RESOURCES.food.supply.banca;
    RESOURCES.food.supply.banca = 3; // 3 de comida para 6 funcionários (escritório 5 + banca 1)
    try {
      const mk = (t) => { const s = fresh({ time: t }); s.resident.level = 10; addRoom(s, 1, 'escritorio', 0); addRoom(s, 1, 'banca', 3); return s; };
      const hour = (h) => ((h - B.clock.startHour) / 24) * B.clock.cycleSeconds;
      const at12 = mk(hour(12)), at14 = mk(hour(14.5));
      expect(resourceState(B, at12).food.coverage).toBeCloseTo(0.5, 9);
      const ratio = productionMult(B, resourceState(B, at12), 'escritorio') / productionMult(B, resourceState(B, at14), 'escritorio');
      expect(ratio).toBeCloseTo(0.75, 9);
      advance(B, at12, 10, undefined, 0.5); advance(B, at14, 10, undefined, 0.5);
      const m = (B.rooms.escritorio.mult.dia);
      expect(at12.floors[0].rooms[0].stock / at14.floors[0].rooms[0].stock).toBeCloseTo(0.75, 3);
      expect(m).toBeGreaterThan(0);
    } finally { RESOURCES.food.supply.banca = keep; }
  });
});

import { effectiveRoomIncome, incomePerSecond } from '../src/core/econ.js';
import { variantOf, VARIANTS } from '../src/render/variant.js';
import { xpNeeded } from '../src/core/residents.js';

describe('revisão 3: ficha, XP e variante de arte', () => {
  it('a renda da ficha é a que a simulação deposita (seis kitinetes e um gerador, faltando energia)', () => {
    const s = withFloors(3); s.resident.level = 1;
    for (let i = 0; i < 6; i++) addRoom(s, 1, 'kitinete', i);
    addRoom(s, 1, 'kitinete', 7); addRoom(s, 1, 'kitinete', 8); // 8 salas produtivas
    s.basements.push({ rooms: [] }); addRoom(s, -1, 'gerador', 0); // energia 5 para 8: 5/8
    const room = s.floors[0].rooms[0];
    const ficha = effectiveRoomIncome(B, s, 1, room, 'dia');
    const antes = room.stock; advance(B, s, 1, undefined, 1);
    expect(room.stock - antes).toBeCloseTo(ficha, 9);
    expect(ficha).toBeLessThan(B.rooms.kitinete.income);
    // e a soma das fichas bate com o HUD
    const soma = s.floors[0].rooms.reduce((n, r) => n + effectiveRoomIncome(B, s, 1, r, 'dia'), 0);
    expect(soma).toBeCloseTo(incomePerSecond(B, s, 'dia'), 9);
  });
  it('quem chega na entrega da obra não rende XP nesse passo (passos de 0,25 e de 6 s)', () => {
    for (const step of [0.25, 6]) {
      const s = fresh();
      buildRoom(B, s, 1, 0, 'apto'); // 6 s de obra, 2 moradores
      advance(B, s, 6, undefined, step);
      expect(s.floors[0].rooms[0].building).toBe(false);
      expect(s.resident.xp).toBeCloseTo(0, 9);
      advance(B, s, 10, undefined, step);
      expect(s.resident.xp).toBeCloseTo(2 * 10, 6);
      expect(s.resident.level).toBe(1);
    }
    expect(xpNeeded(B, 1)).toBeGreaterThan(20);
  });
  it('a variante de arte é só do id da sala e sempre cai nas linhas válidas do atlas', () => {
    for (let id = 0; id < 5000; id++) {
      const v = variantOf(id);
      expect(Number.isInteger(v) && v >= 0 && v < VARIANTS).toBe(true);
      expect(variantOf(id)).toBe(v);
    }
    expect(variantOf(6)).toBeGreaterThanOrEqual(0);
    expect(variantOf(18)).toBeGreaterThanOrEqual(0);
    expect(new Set(Array.from({ length: 50 }, (_, i) => variantOf(i))).size).toBeGreaterThan(1);
  });
});

import { projectedRoomIncome } from '../src/core/econ.js';
import { RESOURCES as R2 } from '../src/core/resources.js';

describe('ficha: projeção por fase', () => {
  it('às 12h a projeção do entardecer não herda o desconto do almoço', () => {
    const keep = R2.food.supply.banca;
    R2.food.supply.banca = 0;
    try {
      const hourT = (h) => ((h - B.clock.startHour) / 24) * B.clock.cycleSeconds;
      const s = fresh({ time: hourT(12) });
      const room = addRoom(s, 1, 'escritorio', 0);
      const projetada = projectedRoomIncome(B, s, 1, room, 'entardecer');
      const real18 = projectedRoomIncome(B, { ...s, time: hourT(18) }, 1, room, 'entardecer'); // às 18h a hora é a de agora
      expect(projetada).toBeCloseTo(real18, 9);
      const agora = projectedRoomIncome(B, s, 1, room, 'dia'); // 12h: dentro do almoço
      expect(agora).toBeLessThan(projectedRoomIncome(B, { ...s, time: hourT(15) }, 1, room, 'dia'));
    } finally { R2.food.supply.banca = keep; }
  });
});
