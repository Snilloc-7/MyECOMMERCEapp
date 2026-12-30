import { formatMoney, toMinorUnits } from './formatters';

describe('formatMoney', () => {
  it('formats pesewas as GHS currency', () => {
    const result = formatMoney(14550);
    expect(result).toContain('145.50');
    expect(result).toMatch(/GH|GHS/);
  });

  it('handles zero and non-finite inputs safely', () => {
    expect(formatMoney(0)).toContain('0.00');
    expect(formatMoney(NaN)).toContain('0.00');
    expect(formatMoney(undefined)).toContain('0.00');
  });
});

describe('toMinorUnits', () => {
  it('converts major GHS amounts to integer pesewas accurately', () => {
    expect(toMinorUnits(49.99)).toBe(4999);
    expect(toMinorUnits('19.9')).toBe(1990);
    expect(toMinorUnits(0)).toBe(0);
  });

  it('throws on negative or invalid values', () => {
    expect(() => toMinorUnits(-5)).toThrow();
    expect(() => toMinorUnits('abc')).toThrow();
  });
});
