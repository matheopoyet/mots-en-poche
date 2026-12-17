import { describe, expect, it } from 'vitest';
import { debutDeSemaine, xpParSemaine } from './semaines';

describe('semaines', () => {
  it('commence le lundi ou le dimanche', () => {
    // Le 20/12/2026 est un dimanche.
    expect(debutDeSemaine('2026-12-20', 'lundi')).toBe('2026-12-14');
    expect(debutDeSemaine('2026-12-20', 'dimanche')).toBe('2026-12-20');
    expect(debutDeSemaine('2027-01-02', 'lundi')).toBe('2026-12-28');
  });
  it('additionne les XP par semaine et ignore le plus ancien', () => {
    const gains = [
      { jour: '2026-12-14', xpGagnes: 100 }, { jour: '2026-12-17', xpGagnes: 50 },
      { jour: '2026-12-13', xpGagnes: 30 }, { jour: '2026-10-01', xpGagnes: 999 }, {},
    ];
    expect(xpParSemaine(gains, '2026-12-17', 'lundi', 2)).toEqual([
      { semaine: '2026-12-07', xp: 30 }, { semaine: '2026-12-14', xp: 150 },
    ]);
    expect(xpParSemaine([], '2026-12-17', 'lundi')).toHaveLength(8);
  });
});
