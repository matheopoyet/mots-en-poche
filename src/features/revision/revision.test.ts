import { describe, expect, it } from 'vitest';
import type { Flashcard } from '../../db/types';
import { ajouterJours } from '../../lib/dates';
import { dureeQuestion } from '../../lib/regles';
import { noter, selectionner } from './revision';

const carte = (motId: string, prochaineRevision: string, palier = 0): Flashcard => ({
  id: motId, updatedAt: 0, motId, maitrise: 'NOUVEAU', palier, nbReussites: 0, nbEchecs: 0, prochaineRevision,
});

describe('révision', () => {
  it('ajoute des jours à travers une année', () => {
    expect(ajouterJours('2026-12-31', 1)).toBe('2027-01-01');
  });
  it('choisit les cartes à échéance, ou tout un thème', () => {
    const cartes = [carte('b', '2026-12-17'), carte('a', '2026-12-18'), carte('c', '2026-12-10')];
    expect(selectionner(cartes, '2026-12-17').map((c) => c.motId)).toEqual(['c', 'b']);
    expect(selectionner(cartes, '2026-12-17', new Set(['a'])).map((c) => c.motId)).toEqual(['a']);
    expect(selectionner([], '2026-12-17')).toEqual([]);
  });
  it('espace les révisions de 1, 3, 7, 14 puis 30 jours', () => {
    let c = carte('a', '2026-12-01');
    const dates: string[] = [];
    for (let i = 0; i < 6; i++) {
      c = noter(c, true, c.prochaineRevision, 0);
      dates.push(c.prochaineRevision);
    }
    expect(dates).toEqual(['2026-12-02', '2026-12-05', '2026-12-12', '2026-12-26', '2027-01-25', '2027-02-24']);
    expect(c.maitrise).toBe('MAITRISE');
  });
  it('ne monte pas si on révise en avance', () => {
    const c = noter(carte('a', '2026-12-20', 2), true, '2026-12-17', 0);
    expect([c.palier, c.prochaineRevision, c.nbReussites]).toEqual([2, '2026-12-20', 1]);
  });
  it('repart de zéro après un « à revoir »', () => {
    const c = noter(carte('a', '2026-12-01', 4), false, '2026-12-17', 0);
    expect([c.palier, c.maitrise, c.prochaineRevision, c.nbEchecs]).toEqual([0, 'A_REVOIR', '2026-12-17', 1]);
  });
  it('double le chrono des questions longues', () => {
    expect([dureeQuestion(30, 'QCM'), dureeQuestion(30, 'AssociationPaires')]).toEqual([30, 60]);
  });
});
