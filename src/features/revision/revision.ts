// CtrlRevision : sélection et notation des flashcards.
import type { Base } from '../../db/schema';
import type { Flashcard } from '../../db/types';
import { ajouterJours } from '../../lib/dates';
import { INTERVALLES, PALIER_MAITRISE } from '../../lib/regles';

/** Cartes d'un thème (toutes), ou cartes arrivées à échéance. Les plus en retard d'abord. */
export function selectionner(cartes: Flashcard[], aujourdhui: string, motsDuTheme?: Set<string>): Flashcard[] {
  return cartes
    .filter((c) => (motsDuTheme ? motsDuTheme.has(c.motId) : c.prochaineRevision <= aujourdhui))
    .sort((a, b) => a.prochaineRevision.localeCompare(b.prochaineRevision) || a.motId.localeCompare(b.motId));
}

export function noter(carte: Flashcard, su: boolean, aujourdhui: string, maintenant: number): Flashcard {
  if (!su) {
    return { ...carte, updatedAt: maintenant, palier: 0, maitrise: 'A_REVOIR', nbEchecs: carte.nbEchecs + 1, prochaineRevision: aujourdhui };
  }
  const reussie = { ...carte, updatedAt: maintenant, nbReussites: carte.nbReussites + 1 };
  // Réviser avant l'échéance ne fait pas monter : sinon un mot serait « maîtrisé » en une heure.
  if (carte.prochaineRevision > aujourdhui) return reussie;
  const palier = Math.min(carte.palier + 1, INTERVALLES.length);
  return {
    ...reussie,
    palier,
    maitrise: palier >= PALIER_MAITRISE ? 'MAITRISE' : 'EN_COURS',
    prochaineRevision: ajouterJours(aujourdhui, INTERVALLES[palier - 1]!),
  };
}

export async function evaluer(db: Base, id: string, su: boolean, aujourdhui: string): Promise<void> {
  await db.transaction('rw', db.flashcards, async () => {
    const carte = await db.flashcards.get(id);
    if (carte) await db.flashcards.put(noter(carte, su, aujourdhui, Date.now()));
  });
}
