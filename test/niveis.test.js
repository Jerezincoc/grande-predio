import { describe, expect, it } from 'vitest';
import { coinVisible } from '../src/render/building.js';
import { collectRoom, upgradeRoom } from '../src/core/actions.js';
import { levelMult, roomIncome, roomLevelCost, stockCap, visualTier } from '../src/core/econ.js';
import { tick } from '../src/core/sim.js';
import { B, BFree, addRoom, newState } from './helpers.js';

describe('nível da sala', () => {
  it('multiplicador: +8% por nível e x1,4 nos níveis 5 e 10', () => {
    expect(levelMult(B, 1)).toBe(1);
    expect(levelMult(B, 4)).toBeCloseTo(1.24);
    expect(levelMult(B, 5)).toBeCloseTo(1.32 * 1.4);
    expect(levelMult(B, 10)).toBeCloseTo(1.72 * 1.4 * 1.4);
  });
  it('custo cresce 1,6x por nível e some no máximo', () => {
    const c1 = roomLevelCost(B, 1, 'apto', 1), c2 = roomLevelCost(B, 1, 'apto', 2);
    expect(c1).toBe(Math.round(B.rooms.apto.baseCost * 4));
    expect(c2 / c1).toBeCloseTo(1.6, 1);
    expect(roomLevelCost(B, 1, 'apto', B.levels.max)).toBeNull();
  });
  it('reforma nos níveis 4 e 8', () => {
    expect([1, 3, 4, 7, 8, 10].map((n) => visualTier(B, n))).toEqual([0, 0, 1, 1, 2, 2]);
  });
  it('melhorar cobra e enfileira; o nível e a renda só sobem na entrega', () => {
    const st = newState({ money: 10000 });
    const r = addRoom(st, 1, 'apto', 0);
    const before = roomIncome(B, 'apto', 1, 'dia', 1, r.level), cap = stockCap(B, 'apto', 1, r.level);
    const res = upgradeRoom(B, st, 1, r.id);
    expect(res).toMatchObject({ ok: true, level: 2, reform: false });
    expect(st.money).toBe(10000 - res.cost);
    expect(r.level).toBe(1); // ainda não
    expect(st.jobs).toHaveLength(1);
    tick(B, st, res.time + 1);
    expect(r.level).toBe(2);
    expect(roomIncome(B, 'apto', 1, 'dia', 1, r.level)).toBeGreaterThan(before);
    expect(stockCap(B, 'apto', 1, r.level)).toBeGreaterThan(cap);
  });
  it('duplo clique gera um débito e um job; dá para coletar durante a reforma', () => {
    const st = newState({ money: 10000 });
    const r = addRoom(st, 1, 'apto', 0, { stock: 5 });
    const a = upgradeRoom(B, st, 1, r.id), b = upgradeRoom(B, st, 1, r.id);
    expect(a.ok).toBe(true);
    expect(b.ok).toBe(false);
    expect(st.jobs).toHaveLength(1);
    expect(st.money).toBe(10000 - a.cost);
    expect(collectRoom(st, 1, r.id).ok).toBe(true);
  });
  it('avisa quando a melhora traz acabamento novo e recusa sem dinheiro ou em obra', () => {
    const st = newState({ money: 1e9 });
    const r = addRoom(st, 1, 'apto', 0, { level: 3 });
    expect(upgradeRoom(B, st, 1, r.id).reform).toBe(true);
    st.money = 1;
    const r2 = addRoom(st, 1, 'kitinete', 8);
    expect(upgradeRoom(B, st, 1, r2.id).reason).toMatch(/Dinheiro/);
    const o = addRoom(st, 1, 'kitinete', 4, { building: true });
    expect(upgradeRoom(B, st, 1, o.id).ok).toBe(false);
  });
  it('a simulação usa o nível', () => {
    const a = newState(), b = newState();
    const ra = addRoom(a, 1, 'apto', 0), rb = addRoom(b, 1, 'apto', 0, { level: 5 });
    tick(BFree, a, 10); tick(BFree, b, 10);
    expect(rb.stock).toBeGreaterThan(ra.stock * 1.5);
  });
  it('reforma que acaba no meio do passo: 1 s na taxa antiga e 1 s na nova', () => {
    const a = newState({ money: 10000 }), b = newState({ money: 10000 });
    const ra = addRoom(a, 1, 'apto', 0), rb = addRoom(b, 1, 'apto', 0);
    const res = upgradeRoom(BFree, a, 1, ra.id);
    upgradeRoom(BFree, b, 1, rb.id);
    a.jobs[0].remaining = 1; b.jobs[0].remaining = 1;
    tick(BFree, a, 2);
    const antiga = roomIncome(BFree, 'apto', 1, 'dia', 1, 1), nova = roomIncome(BFree, 'apto', 1, 'dia', 1, res.level);
    expect(ra.level).toBe(2);
    expect(ra.stock).toBeCloseTo(antiga + nova, 6);
    // passos de 0,25 s dão o mesmo resultado
    for (let i = 0; i < 8; i++) tick(BFree, b, 0.25);
    expect(rb.stock).toBeCloseTo(ra.stock, 6);
  });
  it('sem moeda o canto não é área de coleta', () => {
    const st = newState(); const r = addRoom(st, 1, 'apto', 0, { stock: 1 });
    expect(coinVisible(BFree, r, 1)).toBe(false);
    r.stock = 8;
    expect(coinVisible(BFree, r, 1)).toBe(true);
  });
});
