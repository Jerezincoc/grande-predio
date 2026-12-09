import { describe, expect, it } from 'vitest';
import { previewBuild, shiftCell } from '../src/core/preview.js';
import { BFree, addRoom, newState } from './helpers.js';

const B = BFree;
describe('pré-visualização de obra', () => {
  it('mostra onde a sala cabe, custo e tempo', () => {
    const st = newState({ money: 500 });
    const p = previewBuild(B, st, 1, 3, 'apto');
    expect(p).toMatchObject({ x: 3, width: 2, height: 1, ok: true });
    expect(p.cost).toBeGreaterThan(0);
    expect(p.time).toBeGreaterThan(0);
  });
  it('desliza para a esquerda quando bate na parede da direita', () => {
    const st = newState({ money: 500 });
    expect(previewBuild(B, st, 1, 11, 'apto').x).toBe(10);
  });
  it('não cabe: vermelho com motivo e fantasma dentro da grade', () => {
    const st = newState({ money: 500 });
    addRoom(st, 1, 'apto', 4);
    const p = previewBuild(B, st, 1, 5, 'familiar');
    expect(p.ok).toBe(false);
    expect(p.reason).toMatch(/Não cabe|bloqueado/);
    expect(p.x + p.width).toBeLessThanOrEqual(B.cellsPerFloor);
  });
  it('sem dinheiro cabe, mas não paga', () => {
    const st = newState({ money: 1 });
    const p = previewBuild(B, st, 1, 0, 'apto');
    expect(p.ok).toBe(false);
    expect(p.reason).toMatch(/Dinheiro/);
  });
  it('shiftCell anda dentro do vão livre', () => {
    const st = newState();
    addRoom(st, 1, 'apto', 4);
    expect(shiftCell(B, st, 1, 3, 1)).toBe(3); // 4 é sala
    expect(shiftCell(B, st, 1, 3, -1)).toBe(2);
    expect(shiftCell(B, st, 1, 6, -1)).toBe(6);
  });
});
