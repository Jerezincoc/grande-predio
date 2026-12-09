import { describe, expect, it } from 'vitest';
import { shortTime, textWidth } from '../src/render/rings.js';

describe('contagem do anel', () => {
  it('formata curto', () => {
    expect(shortTime(0.2)).toBe('1S');
    expect(shortTime(59)).toBe('59S');
    expect(shortTime(125)).toBe('2:05');
    expect(shortTime(3725)).toBe('1H02');
    expect(shortTime(-3)).toBe('0S');
  });
  it('mede o texto em pixels', () => { expect(textWidth('2:05')).toBe(15); });
});
