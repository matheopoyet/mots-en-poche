// CtrlRevision : sélection et notation des flashcards.
import type { Base } from '../../db/schema';
import type { Flashcard } from '../../db/types';
import { ajouterJours } from '../../lib/dates';
import { INTERVALLES, PALIER_MAITRISE, PALIER_SANS_ECRIT } from '../../lib/regles';

/** Cartes d'un ensemble de mots (toutes), ou cartes arrivées à échéance. Les plus en retard d'abord. */
export function selectionner(cartes: Flashcard[], aujourdhui: string, motsChoisis?: Set<string>): Flashcard[] {
  return cartes
    .filter((c) => (motsChoisis ? motsChoisis.has(c.motId) : c.prochaineRevision <= aujourdhui))
    .sort((a, b) => a.prochaineRevision.localeCompare(b.prochaineRevision) || a.motId.localeCompare(b.motId));
}

/**
 * Note la première réponse d'une carte.
 * - Oublié : retour au palier 0, révision le lendemain (le mot vient d'être revu dans la séance).
 * - Su avant l'échéance : on compte la réussite, mais le calendrier ne bouge pas.
 * - Su à l'échéance : palier suivant. Sans l'avoir écrit, on s'arrête au palier 3.
 */
export function noter(carte: Flashcard, su: boolean, aujourdhui: string, maintenant: number, ecrit = true): Flashcard {
  if (!su) {
    return { ...carte, updatedAt: maintenant, palier: 0, maitrise: 'A_REVOIR', nbEchecs: carte.nbEchecs + 1, prochaineRevision: ajouterJours(aujourdhui, 1) };
  }
  const reussie = { ...carte, updatedAt: maintenant, nbReussites: carte.nbReussites + 1 };
  // Réviser avant l'échéance ne fait pas monter : sinon un mot serait « maîtrisé » en une heure.
  if (carte.prochaineRevision > aujourdhui) return reussie;
  const plafond = ecrit ? INTERVALLES.length : Math.max(carte.palier, PALIER_SANS_ECRIT);
  const palier = Math.min(carte.palier + 1, plafond);
  return {
    ...reussie,
    palier,
    maitrise: palier >= PALIER_MAITRISE ? 'MAITRISE' : 'EN_COURS',
    prochaineRevision: ajouterJours(aujourdhui, INTERVALLES[palier - 1]!),
  };
}

export async function evaluer(db: Base, id: string, su: boolean, aujourdhui: string, ecrit = true): Promise<void> {
  await db.transaction('rw', db.flashcards, async () => {
    const carte = await db.flashcards.get(id);
    if (carte) await db.flashcards.put(noter(carte, su, aujourdhui, Date.now(), ecrit));
  });
}
