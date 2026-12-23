import { describe, expect, it } from 'vitest';
import { COURS } from './cours';
import figes from './niveaux.figes.json?raw';
import { AJOUTS, PRATIQUE } from './pratique';
import { MOTS, THEMES } from './mots';
import { NIVEAUX } from './niveaux';

const uniques = (liste: string[]) => new Set(liste).size === liste.length;
const exercices = NIVEAUX.flatMap((n) => n.exercices);

describe('catalogue de départ', () => {
  it('garde les 6 thèmes de départ en tête et contient 42 cours', () => {
    expect(THEMES.slice(0, 6).map((t) => t.id)).toEqual(['famille', 'nourriture', 'maison', 'voyages', 'travail', 'idees']);
    expect(COURS).toHaveLength(42);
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
    expect(NIVEAUX.slice(0, 6).map((n) => n.exercices.length)).toEqual([12, 12, 13, 13, 14, 14]);
    expect(NIVEAUX.slice(6, 22).every((n) => n.exercices.length === 14)).toBe(true);
    expect(NIVEAUX.slice(22).every((n) => n.exercices.length === 12)).toBe(true);
  });
  it('ne devient jamais plus facile', () => {
    for (let i = 1; i < NIVEAUX.length; i++) {
      expect(NIVEAUX[i]!.nbVies).toBeLessThanOrEqual(NIVEAUX[i - 1]!.nbVies);
      expect(NIVEAUX[i]!.dureeChrono).toBeLessThanOrEqual(NIVEAUX[i - 1]!.dureeChrono);
    }
  });
  // La progression est enregistrée par numéro de niveau et identifiant d'exercice : on peut ajouter, jamais déplacer.
  it('ne change rien à ce qui était déjà dans les niveaux', () => {
    const anciens = JSON.parse(figes) as { numero: number; theme: string; mots: string[]; exercices: string[]; defi: string[] }[];
    for (const a of anciens) {
      const n = NIVEAUX[a.numero - 1]!;
      expect([n.numero, n.themeId], `niveau ${a.numero}`).toEqual([a.numero, a.theme]);
      expect(n.motIds.slice(0, a.mots.length)).toEqual(a.mots);
      expect(n.exercices.slice(0, a.exercices.length).map((e) => `${e.id}|${e.consigne}`)).toEqual(a.exercices);
      expect(n.defi.exerciceIds).toEqual(a.defi);
    }
  });
  it('donne à chaque cours un niveau, des phrases à compléter et à ordonner', () => {
    for (const c of COURS) {
      const dansUnNiveau = exercices.filter((e) => e.coursId === c.id).map((e) => e.consigne);
      const trous = new Set([...dansUnNiveau, ...(PRATIQUE.get(c.id)?.trous.map((t) => t.phrase) ?? [])]);
      expect(dansUnNiveau.length, c.id).toBeGreaterThan(0);
      expect(trous.size, c.id).toBeGreaterThanOrEqual(3);
      expect(PRATIQUE.get(c.id)?.ordre.length, c.id).toBe(3);
    }
    expect([...PRATIQUE.keys()].filter((id) => !COURS.some((c) => c.id === id))).toEqual([]);
    for (const { trous } of PRATIQUE.values()) {
      for (const t of trous) expect(uniques([t.reponse, ...t.autres]) && t.phrase.includes('____'), t.phrase).toBe(true);
    }
    for (const { ordre } of PRATIQUE.values()) {
      for (const o of ordre) {
        expect(o.leurres, o.anglais).toHaveLength(2);
        // Un leurre identique à un mot de la phrase ne piégerait personne.
        expect(o.leurres.filter((l) => o.anglais.split(' ').includes(l)), o.anglais).toEqual([]);
      }
    }
    expect(uniques(AJOUTS.map(([, id]) => id))).toBe(true);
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
