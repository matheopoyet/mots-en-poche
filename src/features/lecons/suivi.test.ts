import { describe, expect, it } from 'vitest';
import type { Partie } from '../../db/types';
import { COURS } from '../catalogue/cours';
import { NIVEAUX } from '../catalogue/niveaux';
import { composerSeance } from './seance';
import { noterRegle, nouveautesDesNiveaux, reglesConseillees, reglesVues } from './suivi';

const J = '2026-12-23';
const partie = (niveau: number, exerciceIds: string[], reussie = true): Partie => ({
  id: `p${niveau}`, updatedAt: 1, niveau, finie: true, viesRestantes: 1, defiLance: true, reussie, jour: J,
  reponses: exerciceIds.map((exerciceId) => ({ exerciceId, phase: 'exercices', valeur: '', correcte: true })),
});
const anciens = NIVEAUX[0]!.exercices.filter((e) => !e.ajout).map((e) => e.id);
const tous = NIVEAUX[0]!.exercices.map((e) => e.id);

describe('nouveautés', () => {
  it('signale un niveau réussi avant l\'ajout, sans le rouvrir', () => {
    expect(nouveautesDesNiveaux(NIVEAUX, [partie(1, anciens)])).toEqual(new Map([[1, ['possessifs']]]));
  });
  it('ne signale rien à un nouveau joueur ni après avoir répondu aux nouvelles questions', () => {
    expect(nouveautesDesNiveaux(NIVEAUX, []).size).toBe(0);
    expect(nouveautesDesNiveaux(NIVEAUX, [partie(1, tous)]).size).toBe(0);
    expect(nouveautesDesNiveaux(NIVEAUX, [partie(1, anciens, false)]).size).toBe(0);
  });
});

describe('règles à pratiquer', () => {
  it('retient les règles rencontrées en jouant', () => {
    expect([...reglesVues(NIVEAUX, [partie(1, anciens)])].sort()).toEqual(['articles', 'be-present']);
  });
  it('met les nouveautés en premier et cache ce qui n\'est pas à échéance', () => {
    const suivis = new Map([
      ['articles', { palier: 2, prochaine: '2026-12-26' }],
      ['lieu', { palier: 1, prochaine: J }],
    ]);
    expect(reglesConseillees(new Set(['be-present', 'articles', 'lieu']), new Set(['possessifs']), suivis, J))
      .toEqual(['possessifs', 'lieu', 'be-present']);
  });
  it('espace quand la série est sans faute, rapproche sinon', () => {
    const un = noterRegle(undefined, 0, J);
    expect(un).toEqual({ palier: 1, prochaine: '2026-12-24' });
    expect(noterRegle(un, 0, '2026-12-24')).toEqual({ palier: 2, prochaine: '2026-12-27' });
    expect(noterRegle(un, 0, J)).toEqual(un); // en avance
    expect(noterRegle({ palier: 3, prochaine: J }, 1, J)).toEqual({ palier: 3, prochaine: '2026-12-24' });
    expect(noterRegle({ palier: 3, prochaine: J }, 2, J)).toEqual({ palier: 0, prochaine: '2026-12-24' });
  });
});

describe('séance', () => {
  it('propose pour chaque cours des phrases à compléter et à reconstruire', () => {
    for (const c of COURS) {
      const seance = composerSeance(c.id, NIVEAUX);
      expect(seance.filter((q) => q.type === 'trou').length, c.id).toBeGreaterThanOrEqual(3);
      expect(seance.filter((q) => q.type === 'ordre').length, c.id).toBe(3);
      for (const q of seance) {
        if (q.type === 'trou') expect(q.choix, q.phrase).toContain(q.reponse);
        else {
          const mots = q.anglais.split(' ');
          expect(q.mots, q.anglais).toEqual(expect.arrayContaining(mots));
          expect(q.mots, q.anglais).toHaveLength(mots.length + 2);
        }
      }
    }
  });
});
