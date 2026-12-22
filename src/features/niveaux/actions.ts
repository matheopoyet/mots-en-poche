// Lectures et écritures en base pour les niveaux.
import type { Base } from '../../db/schema';
import type { Flashcard, Niveau, Partie } from '../../db/types';
import { ajouterJours, jourDe } from '../../lib/dates';
import { nouvellePartie, repondre } from './partie';
import { etatsDesNiveaux } from './progression';

export async function partieEnCours(db: Base): Promise<Partie | undefined> {
  return db.parties.filter((p) => !p.finie).first();
}

/** Reprend la partie de ce niveau, ou en démarre une. Une seule partie en cours à la fois. */
export async function demarrerPartie(db: Base, niveaux: Niveau[], niveau: Niveau, maintenant = new Date()): Promise<Partie> {
  return db.transaction('rw', db.parties, db.flashcards, async () => {
    const parties = await db.parties.toArray();
    if (etatsDesNiveaux(niveaux, parties)[niveaux.indexOf(niveau)]!.etat === 'VERROUILLE') {
      throw new Error('Niveau verrouillé');
    }
    const enCours = parties.find((p) => !p.finie);
    if (enCours?.niveau === niveau.numero) return enCours;
    if (enCours) await db.parties.delete(enCours.id);

    const connus = new Set((await db.flashcards.toArray()).map((f) => f.motId));
    const cartes: Flashcard[] = niveau.motIds
      .filter((motId) => !connus.has(motId))
      .map((motId) => ({
        id: crypto.randomUUID(),
        updatedAt: maintenant.getTime(),
        motId,
        maitrise: 'NOUVEAU',
        palier: 0,
        nbReussites: 0,
        nbEchecs: 0,
        // Le niveau joué sert déjà de premier rappel : la première révision vient le lendemain.
        prochaineRevision: ajouterJours(jourDe(maintenant), 1),
      }));
    await db.flashcards.bulkAdd(cartes);

    const partie = nouvellePartie(niveau, maintenant.getTime(), crypto.randomUUID());
    await db.parties.add(partie);
    return partie;
  });
}

export async function lancerDefi(db: Base, partieId: string): Promise<void> {
  await db.parties.update(partieId, { defiLance: true, updatedAt: Date.now() });
}

export async function enregistrerReponse(db: Base, niveau: Niveau, partieId: string, valeur: string, maintenant = new Date()): Promise<Partie> {
  return db.transaction('rw', db.parties, async () => {
    const avant = await db.parties.get(partieId);
    if (!avant) throw new Error('Partie introuvable');
    const apres = repondre(avant, niveau, valeur, maintenant.getTime(), jourDe(maintenant));
    await db.parties.put(apres);
    return apres;
  });
}
