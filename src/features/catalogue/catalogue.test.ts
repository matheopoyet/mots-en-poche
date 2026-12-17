import { describe, expect, it } from 'vitest';
import { COURS } from './cours';
import { MOTS, THEMES } from './mots';
import { NIVEAUX } from './niveaux';

const uniques = (liste: string[]) => new Set(liste).size === liste.length;
const exercices = NIVEAUX.flatMap((n) => n.exercices);

describe('catalogue de départ', () => {
  it('garde les 6 thèmes de départ en tête et contient 20 cours', () => {
    expect(THEMES.slice(0, 6).map((t) => t.id)).toEqual(['famille', 'nourriture', 'maison', 'voyages', 'travail', 'idees']);
    expect(COURS).toHaveLength(20);
  });
  it('fait passer chaque mot par au moins un niveau', () => {
    const joues = new Set(NIVEAUX.flatMap((n) => n.motIds));
    expect(MOTS.filter((m) => !joues.has(m.id))).toEqual([]);
  });
  it('a une phrase d’exemple contenant chaque mot', () => {
    expect(MOTS.filter((m) => !m.exemple || !new RegExp(`\\b${m.anglais}\\b`, 'i').test(m.exemple)).map((m) => m.anglais)).toEqual([]);
  });
  it('ne propose jamais deux fois la même traduction dans un niveau', () => {
    for (const n of NIVEAUX) {
      const fr = n.motIds.map((id) => MOTS.find((m) => m.id === id)!.francais);
      expect(uniques(fr), `niveau ${n.numero}`).toBe(true);
    }
  });
  it('a des identifiants uniques', () => {
    expect(uniques(MOTS.map((m) => m.id))).toBe(true);
    expect(uniques(exercices.map((e) => e.id))).toBe(true);
    expect(uniques(COURS.map((c) => c.id))).toBe(true);
  });
  it('a le nombre d’exercices prévu par niveau', () => {
    expect(NIVEAUX.slice(0, 6).map((n) => n.exercices.length)).toEqual([10, 10, 11, 11, 12, 12]);
    expect(NIVEAUX.slice(6).every((n) => n.exercices.length === 12)).toBe(true);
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
