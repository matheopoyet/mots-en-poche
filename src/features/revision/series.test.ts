import { describe, expect, it } from 'vitest';
import type { Flashcard, Niveau } from '../../db/types';
import { dans, ecartJours, etatSerie, seriesConseillees } from './series';

const niveau = (numero: number, motIds: string[]) => ({ numero, motIds }) as Niveau;
const carte = (motId: string, prochaineRevision: string, maitrise: Flashcard['maitrise'] = 'EN_COURS'): Flashcard => ({
  id: motId, updatedAt: 0, motId, maitrise, palier: 1, nbReussites: 0, nbEchecs: 0, prochaineRevision,
});
const index = (cartes: Flashcard[]) => new Map(cartes.map((c) => [c.motId, c]));

describe('séries de révision', () => {
  const auj = '2026-12-22';
  it('compte les mots à revoir, maîtrisés et la prochaine date', () => {
    const e = etatSerie(niveau(1, ['a', 'b', 'c', 'd']), index([
      carte('a', '2026-12-20'), carte('b', '2026-12-22'), carte('c', '2026-12-30', 'MAITRISE'), carte('d', '2026-12-25'),
    ]), auj);
    expect([e.jouee, e.total, e.aRevoir, e.maitrises, e.prochaine]).toEqual([true, 4, 2, 1, '2026-12-25']);
  });
  it('une série dont aucun mot n\'a été découvert n\'est pas jouée', () => {
    const e = etatSerie(niveau(2, ['x', 'y']), new Map(), auj);
    expect([e.jouee, e.aRevoir, e.prochaine]).toEqual([false, 0, undefined]);
  });
  it('conseille d\'abord la série la plus chargée', () => {
    const etats = [
      etatSerie(niveau(1, ['a', 'b']), index([carte('a', auj), carte('b', '2027-01-01')]), auj),
      etatSerie(niveau(2, ['c', 'd']), index([carte('c', auj), carte('d', auj)]), auj),
      etatSerie(niveau(3, ['e']), index([carte('e', '2027-01-01')]), auj),
    ];
    expect(seriesConseillees(etats).map((e) => e.niveau.numero)).toEqual([2, 1]);
  });
  it('mesure l\'écart en jours à travers un changement d\'année', () => {
    expect(ecartJours('2026-12-31', '2027-01-02')).toBe(2);
    expect([dans(0), dans(1), dans(5)]).toEqual(["aujourd'hui", 'demain', 'dans 5 jours']);
  });
});
