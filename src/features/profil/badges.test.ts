import { describe, expect, it } from 'vitest';
import type { Partie } from '../../db/types';
import { rang } from '../../lib/regles';
import { badgesObtenus } from './badges';

const partie = (niveau: number, jour: string, xpGagnes: number, score = 80, reussie = true): Partie => ({
  id: `${niveau}-${jour}`, updatedAt: Date.parse(jour), niveau, finie: true, viesRestantes: 1, defiLance: true, reponses: [],
  jour, reussie, score, xpGagnes,
});

describe('récompenses', () => {
  it('donne le rang et ce qui manque', () => {
    expect(rang(0)).toEqual({ nom: 'Débutant', suivant: { nom: 'Apprenti', manque: 200 } });
    expect(rang(600)).toEqual({ nom: 'Confirmé', suivant: { nom: 'Expert', manque: 600 } });
    expect(rang(5000).suivant).toBeUndefined();
  });
  it('ne donne rien sans partie réussie', () => {
    expect(badgesObtenus([partie(1, '2026-12-01', 0, 40, false)]).size).toBe(0);
  });
  it('date chaque badge du jour où il est atteint', () => {
    const obtenus = badgesObtenus([
      partie(3, '2026-12-03', 200, 100),
      partie(1, '2026-12-01', 180),
      partie(2, '2026-12-02', 180),
    ]);
    expect(Object.fromEntries(obtenus)).toEqual({
      premier: '2026-12-01', moitie: '2026-12-03', sansFaute: '2026-12-03', regulier: '2026-12-03', xp500: '2026-12-03',
    });
  });
});
