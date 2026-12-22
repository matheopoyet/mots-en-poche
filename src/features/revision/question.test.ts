import { describe, expect, it } from 'vitest';
import type { Mot } from '../../db/types';
import { choisirFormat, propositions, verifierSaisie } from './question';

const mot = (id: string, anglais: string, themeId = 't1', francais = id): Mot => ({ id, themeId, anglais, francais, exemple: '' });

describe('questions de révision', () => {
  it('propose des choix aux mots fragiles et l\'écriture aux autres', () => {
    expect([0, 1, 2, 5].map((p) => choisirFormat(p, false))).toEqual(['choix', 'choix', 'saisie', 'saisie']);
    expect(choisirFormat(5, true)).toBe('choix');
  });
  it('accepte la casse, les accents et les autres réponses', () => {
    const m = { anglais: 'mother', autres: ['mum'] };
    expect(verifierSaisie('  Mother ', m)).toBe('exacte');
    expect(verifierSaisie('mum', m)).toBe('exacte');
    expect(verifierSaisie('', m)).toBe('fausse');
  });
  it('tolère une faute de frappe seulement sur les mots d\'au moins 5 lettres', () => {
    expect(verifierSaisie('mothr', { anglais: 'mother' })).toBe('presque');
    expect(verifierSaisie('cta', { anglais: 'cat' })).toBe('fausse');
    expect(verifierSaisie('dod', { anglais: 'dog' })).toBe('fausse');
    expect(verifierSaisie('father', { anglais: 'mother' })).toBe('fausse');
  });
  it('mêle le bon mot à des mauvais du même thème, sans doublon ni synonyme', () => {
    const tous = [
      mot('1', 'mother', 't1', 'mère'), mot('2', 'father', 't1', 'père'), mot('3', 'sister', 't1', 'soeur'),
      mot('4', 'brother', 't1', 'frère'), mot('5', 'mum', 't1', 'mère'), mot('6', 'apple', 't2', 'pomme'), mot('7', 'father', 't1', 'papa'),
    ];
    const p = propositions(tous[0]!, tous, 4, () => 0.5);
    expect(p).toHaveLength(4);
    expect(p).toContain('mother');
    expect(new Set(p).size).toBe(4);
    expect(p).not.toContain('mum');
    expect(p).not.toContain('apple');
  });
});
