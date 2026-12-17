import { describe, expect, it } from 'vitest';
import { serie, veille } from './dates';

describe('dates', () => {
  it('trouve la veille à travers un mois et une année', () => {
    expect(veille('2027-01-01')).toBe('2026-12-31');
    expect(veille('2028-03-01')).toBe('2028-02-29');
  });
  it('compte les jours consécutifs', () => {
    expect(serie([], '2026-12-17')).toBe(0);
    expect(serie(['2026-12-17'], '2026-12-17')).toBe(1);
    expect(serie(['2026-12-15', '2026-12-16', '2026-12-16'], '2026-12-17')).toBe(2);
    expect(serie(['2026-12-14', '2026-12-15'], '2026-12-17')).toBe(0);
  });
});
