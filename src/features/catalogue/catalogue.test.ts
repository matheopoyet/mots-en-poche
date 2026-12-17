import { describe, expect, it } from 'vitest';
import { COURS } from './cours';
import { MOTS, THEMES } from './mots';
import { NIVEAUX } from './niveaux';

const uniques = (liste: string[]) => new Set(liste).size === liste.length;
const exercices = NIVEAUX.flatMap((n) => n.exercices);

describe('catalogue de départ', () => {
  it('contient 6 thèmes de 8 mots et 12 cours', () => {
    expect(THEMES).toHaveLength(6);
    expect(MOTS).toHaveLength(48);
    expect(COURS).toHaveLength(12);
  });
  it('a des identifiants uniques', () => {
    expect(uniques(MOTS.map((m) => m.id))).toBe(true);
    expect(uniques(exercices.map((e) => e.id))).toBe(true);
    expect(uniques(COURS.map((c) => c.id))).toBe(true);
  });
  it('a le nombre d’exercices prévu par niveau', () => {
    expect(NIVEAUX.map((n) => n.exercices.length)).toEqual([10, 10, 11, 11, 12, 12]);
  });
  it('ne devient jamais plus facile', () => {
    for (let i = 1; i < NIVEAUX.length; i++) {
      expect(NIVEAUX[i]!.nbVies).toBeLessThanOrEqual(NIVEAUX[i - 1]!.nbVies);
      expect(NIVEAUX[i]!.dureeChrono).toBeLessThanOrEqual(NIVEAUX[i - 1]!.dureeChrono);
    }
  });
  it('a des questions jouables', () => {
    for (const e of exercices) {
      if (e.type === 'QCM') {
        expect(e.choix, e.id).toContain(e.bonneReponse);
        expect(uniques(e.choix), e.id).toBe(true);
      }
      if (e.type === 'PhraseATrous') expect(e.phrase, e.id).toContain('____');
      if (e.coursId) expect(COURS.map((c) => c.id), e.id).toContain(e.coursId);
    }
  });
  it('compose chaque défi avec 5 exercices distincts du niveau', () => {
    for (const n of NIVEAUX) {
      expect(n.defi.exerciceIds).toHaveLength(5);
      expect(uniques(n.defi.exerciceIds)).toBe(true);
      for (const id of n.defi.exerciceIds) expect(n.exercices.map((e) => e.id)).toContain(id);
    }
  });
});
