import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { Base } from '../../db/schema';
import type { Exercice, Partie } from '../../db/types';
import { etoiles, score } from '../../lib/regles';
import { normaliser } from '../../lib/texte';
import { NIVEAUX } from '../catalogue/niveaux';
import { demarrerPartie, enregistrerReponse, lancerDefi, partieEnCours } from './actions';
import { correction, exerciceCourant, reponsePaires, verifier } from './partie';
import { bilan, etatsDesNiveaux } from './progression';

const [un, deux] = [NIVEAUX[0]!, NIVEAUX[1]!];
const bonne = (e: Exercice) => (e.type === 'AssociationPaires' ? reponsePaires(e.paires) : correction(e));

/** Joue la question courante, juste ou fausse. */
async function jouer(db: Base, partie: Partie, juste: boolean, quand: Date) {
  const { exercice } = exerciceCourant(partie, un)!;
  return enregistrerReponse(db, un, partie.id, juste ? bonne(exercice) : 'faux', quand);
}

async function partieComplete(db: Base, justesAuDefi: number, quand: Date) {
  let partie = await demarrerPartie(db, NIVEAUX, un, quand);
  for (let i = 0; i < 10; i++) partie = await jouer(db, partie, true, quand);
  await lancerDefi(db, partie.id);
  partie = (await db.parties.get(partie.id))!;
  for (let i = 0; i < 5; i++) partie = await jouer(db, partie, i < justesAuDefi, quand);
  return partie;
}

describe('règles', () => {
  it('calcule le score et les étoiles', () => {
    expect([score(0, 0), score(3, 5), score(2, 3)]).toEqual([0, 60, 67]);
    expect([etoiles(40, 60), etoiles(60, 60), etoiles(80, 60), etoiles(100, 60)]).toEqual([0, 1, 2, 3]);
  });
  it('tolère casse, espaces, ponctuation et apostrophes', () => {
    expect(normaliser('  I  Won’t go. ')).toBe("i won't go");
  });
  it('refuse des paires mélangées', () => {
    const exercice = un.exercices.find((e) => e.type === 'AssociationPaires')!;
    const [a, b] = [exercice.paires[0]!, exercice.paires[1]!];
    expect(verifier(exercice, reponsePaires(exercice.paires))).toBe(true);
    expect(verifier(exercice, reponsePaires([[a[0], b[1]], [b[0], a[1]], ...exercice.paires.slice(2)]))).toBe(false);
  });
});

describe('scénario : jouer le niveau 1', () => {
  const lundi = new Date(2026, 11, 14, 12);
  const mardi = new Date(2026, 11, 15, 12);

  it('échoue, réussit, débloque le niveau 2 et compte XP et série', async () => {
    const db = new Base('scenario');
    await expect(demarrerPartie(db, NIVEAUX, deux, lundi)).rejects.toThrow('verrouillé');

    const ratee = await partieComplete(db, 2, lundi);
    expect([ratee.finie, ratee.score, ratee.reussie, ratee.xpGagnes]).toEqual([true, 40, false, 0]);
    expect(await db.flashcards.count()).toBe(8);

    const reussie = await partieComplete(db, 5, lundi);
    // 6 exercices de vocabulaire à 10 XP + 4 de règles à 15, puis au défi 3 × 10 + 2 × 15.
    expect([reussie.score, reussie.xpGagnes]).toEqual([100, 180]);
    expect(await db.flashcards.count()).toBe(8);
    await partieComplete(db, 3, mardi);

    const parties = await db.parties.toArray();
    const etats = etatsDesNiveaux(NIVEAUX, parties);
    expect(etats.slice(0, 3).map((e) => e.etat)).toEqual(['TERMINE', 'DEBLOQUE', 'VERROUILLE']);
    expect(etats[0]!.etoiles).toBe(3);
    // 180, puis 120 d'exercices + au défi les 3 premières questions justes (10 + 10 + 10).
    expect(bilan(parties, '2026-12-15')).toEqual({ xp: 330, serie: 2 });
  });

  it('s’arrête quand il n’y a plus de vies', async () => {
    const db = new Base('vies');
    let partie = await demarrerPartie(db, NIVEAUX, un, lundi);
    for (let i = 0; i < 5; i++) partie = await jouer(db, partie, false, lundi);
    expect([partie.finie, partie.viesRestantes, partie.reussie, partie.xpGagnes]).toEqual([true, 0, false, 0]);
    expect(await partieEnCours(db)).toBeUndefined();
  });

  it('reprend la partie en cours au lieu d’en créer une autre', async () => {
    const db = new Base('reprise');
    const debut = await demarrerPartie(db, NIVEAUX, un, lundi);
    await jouer(db, debut, true, lundi);
    const reprise = await demarrerPartie(db, NIVEAUX, un, mardi);
    expect([reprise.id, reprise.reponses.length, await db.parties.count()]).toEqual([debut.id, 1, 1]);
  });
});
