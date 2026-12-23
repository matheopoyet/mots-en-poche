import { describe, expect, it } from 'vitest';
import { nouveautes, type Acquis } from './recompenses';

const etat = (badges: string[], objectifAtteint = false, jour = '2026-12-23'): Acquis => ({ badges, objectifAtteint, jour });

describe('récompenses', () => {
  it('ne signale que les badges qui viennent d\'arriver', () => {
    expect(nouveautes(etat(['premier']), etat(['premier', 'regulier'])).badges).toEqual(['regulier']);
    expect(nouveautes(etat(['premier']), etat(['premier'])).badges).toEqual([]);
  });
  it('signale l\'objectif au moment où il est atteint', () => {
    expect(nouveautes(etat([]), etat([], true)).objectif).toBe(true);
    expect(nouveautes(etat([], true), etat([], true)).objectif).toBe(false);
    expect(nouveautes(etat([], false, '2026-12-22'), etat([], true)).objectif).toBe(false);
  });
});
