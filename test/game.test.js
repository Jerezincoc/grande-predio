import { describe, expect, it } from 'vitest';
import { buildFloor, buildRoom, canBuildFloor, hireBuilder } from '../src/core/actions.js';
import { floorCost, roomCost } from '../src/core/econ.js';
import { applyOffline } from '../src/core/offline.js';
import { load, migrate, save } from '../src/core/save.js';
import { advance } from '../src/core/sim.js';
import { B, memStorage, newState } from './helpers.js';

describe('construção', () => {
  it('constrói sala: cobra, ocupa a vaga e só rende depois da obra', () => {
    const s = newState();
    const cost = roomCost(B, s, 1, 'apto');
    expect(buildRoom(B, s, 1, 0, 'apto').ok).toBe(true);
    expect(s.money).toBe(B.startMoney - cost);
    expect(s.floors[0].slots[0].building).toBe(true);
    advance(B, s, B.rooms.apto.baseTime + 1);
    expect(s.floors[0].slots[0].building).toBe(false);
    expect(s.jobs).toHaveLength(0);
    const before = s.money;
    advance(B, s, 10);
    expect(s.money).toBeGreaterThan(before);
  });
  it('recusa vaga ocupada, sala inexistente e falta de dinheiro', () => {
    const s = newState();
    buildRoom(B, s, 1, 0, 'apto');
    expect(buildRoom(B, s, 1, 0, 'apto').ok).toBe(false);
    expect(buildRoom(B, s, 9, 0, 'apto').ok).toBe(false);
    s.money = 1;
    expect(buildRoom(B, s, 1, 1, 'loja').ok).toBe(false);
  });
  it('constrói andar novo, um por vez', () => {
    const s = newState({ money: 1000 });
    expect(buildFloor(B, s).ok).toBe(true);
    expect(s.money).toBe(1000 - floorCost(B, 2));
    expect(canBuildFloor(B, s).ok).toBe(false);
    advance(B, s, 60);
    expect(s.floors).toHaveLength(2);
    expect(canBuildFloor(B, s).ok).toBe(true);
  });
  it('um pedreiro faz uma obra por vez; dois fazem duas', () => {
    const a = newState({ money: 1000 });
    buildRoom(B, a, 1, 0, 'apto');
    buildRoom(B, a, 1, 1, 'apto');
    advance(B, a, B.rooms.apto.baseTime + 0.5);
    expect(a.jobs).toHaveLength(1);
    const b = newState({ money: 1000 });
    hireBuilder(B, b, 0);
    buildRoom(B, b, 1, 0, 'apto');
    buildRoom(B, b, 1, 1, 'apto');
    advance(B, b, B.rooms.apto.baseTime * 1.1 + 0.5);
    expect(b.jobs).toHaveLength(0);
  });
  it('a obra termina mesmo com passo grande, e a renda só conta depois', () => {
    const big = newState();
    buildRoom(B, big, 1, 0, 'apto');
    advance(B, big, 100, undefined, 100);
    expect(big.jobs).toHaveLength(0);
    const fine = newState();
    buildRoom(B, fine, 1, 0, 'apto');
    advance(B, fine, 100, undefined, 1);
    // tolerância de um passo (1 s): a obra termina no meio do passo
    expect(Math.abs(fine.stats.earned - B.rooms.apto.income * (100 - B.rooms.apto.baseTime))).toBeLessThanOrEqual(B.rooms.apto.income + 1e-6);
  });
});

describe('offline e save', () => {
  it('offline rende pela taxa reduzida e respeita o teto', () => {
    const mk = () => {
      const s = newState();
      s.floors[0].slots[0] = { type: 'apto', building: false };
      return s;
    };
    const on = mk();
    advance(B, on, 3600, undefined, 10);
    const off = mk();
    const r = applyOffline(B, off, 3600);
    expect(r.earned).toBeCloseTo(on.stats.earned * B.offline.incomeRate, 3);
    const long = applyOffline(B, mk(), 100 * 3600);
    expect(long.seconds).toBe(B.offline.capHours * 3600);
    expect(applyOffline(B, mk(), 5)).toBeNull();
  });
  it('salva e carrega o mesmo estado', () => {
    const st = memStorage();
    const s = newState();
    buildRoom(B, s, 1, 0, 'loja');
    expect(save(st, s, 123)).toBe(true);
    const back = load(B, st);
    expect(back).toEqual(s);
    expect(back.savedAt).toBe(123);
  });
  it('rejeita save quebrado ou de versão futura', () => {
    const st = memStorage();
    st.setItem('grande-predio:save', '{lixo');
    expect(load(B, st)).toBeNull();
    expect(migrate(B, { version: 99, floors: [{}], jobs: [], money: 1, time: 0 })).toBeNull();
    expect(migrate(B, { version: 1 })).toBeNull();
  });
});
