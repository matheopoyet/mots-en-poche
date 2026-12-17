import { describe, expect, it } from 'vitest';
import type { Flashcard } from '../../db/types';
import { MOTS, THEMES } from '../catalogue/mots';
import { classerParTheme } from './historique';

const carte = (motId: string): Flashcard => ({
  id: motId, updatedAt: 0, motId, maitrise: 'NOUVEAU', palier: 0, nbReussites: 0, nbEchecs: 0, prochaineRevision: '2026-12-17',
});
const cartes = [carte('nourriture-milk'), carte('famille-mother'), carte('famille-father'), carte('inconnu')];
const resume = (recherche?: string) =>
  classerParTheme(cartes, MOTS, THEMES, recherche).map((g) => [g.theme.id, g.lignes.map((l) => l.mot.anglais)]);

describe('historique', () => {
  it('ne montre que les mots rencontrés, par thème puis par ordre alphabétique', () => {
    expect(resume()).toEqual([['famille', ['father', 'mother']], ['nourriture', ['milk']]]);
    expect(classerParTheme([], MOTS, THEMES)).toEqual([]);
  });
  it('cherche en anglais ou en français, sans tenir compte des accents', () => {
    expect(resume('PERE')).toEqual([['famille', ['father']]]);
    expect(resume('mil')).toEqual([['nourriture', ['milk']]]);
    expect(resume('zzz')).toEqual([]);
  });
});
