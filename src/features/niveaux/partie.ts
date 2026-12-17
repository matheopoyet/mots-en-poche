// Déroulement d'une partie : fonctions pures (CtrlNiveau dans les diagrammes).
import type { Exercice, Niveau, Partie } from '../../db/types';
import { score } from '../../lib/regles';
import { normaliser } from '../../lib/texte';

export type Etape = 'exercices' | 'annonceDefi' | 'defi' | 'terminee';

export function nouvellePartie(niveau: Niveau, maintenant: number, id: string): Partie {
  return { id, updatedAt: maintenant, niveau: niveau.numero, finie: false, viesRestantes: niveau.nbVies, defiLance: false, reponses: [] };
}

const nombre = (partie: Partie, phase: 'exercices' | 'defi') => partie.reponses.filter((r) => r.phase === phase).length;

export function etapeDe(partie: Partie, niveau: Niveau): Etape {
  if (partie.finie) return 'terminee';
  if (partie.defiLance) return 'defi';
  return nombre(partie, 'exercices') < niveau.exercices.length ? 'exercices' : 'annonceDefi';
}

export function exerciceCourant(partie: Partie, niveau: Niveau): { exercice: Exercice; rang: number; total: number } | undefined {
  const etape = etapeDe(partie, niveau);
  if (etape !== 'exercices' && etape !== 'defi') return undefined;
  const liste =
    etape === 'exercices' ? niveau.exercices : niveau.defi.exerciceIds.map((id) => niveau.exercices.find((e) => e.id === id)!);
  const rang = nombre(partie, etape);
  const exercice = liste[rang];
  return exercice && { exercice, rang: rang + 1, total: liste.length };
}

/** Réponse d'une association : « mot=traduction » séparés par « | ». */
export const reponsePaires = (paires: readonly (readonly [string, string])[]) =>
  paires.map(([a, b]) => `${a}=${b}`).sort().join('|');

export function verifier(exercice: Exercice, valeur: string): boolean {
  switch (exercice.type) {
    case 'QCM':
      return valeur === exercice.bonneReponse;
    case 'AssociationPaires':
      return valeur === reponsePaires(exercice.paires);
    case 'PhraseATrous':
      return normaliser(valeur) === normaliser(exercice.motAttendu);
    case 'Traduction':
      return exercice.reponsesAcceptees.some((r) => normaliser(valeur) === normaliser(r));
    case 'ComprehensionOrale':
      return normaliser(valeur) === normaliser(exercice.transcription);
  }
}

export function correction(exercice: Exercice): string {
  switch (exercice.type) {
    case 'QCM':
      return exercice.bonneReponse;
    case 'AssociationPaires':
      return exercice.paires.map(([a, b]) => `${a} = ${b}`).join(', ');
    case 'PhraseATrous':
      return exercice.motAttendu;
    case 'Traduction':
      return exercice.reponsesAcceptees[0]!;
    case 'ComprehensionOrale':
      return exercice.transcription;
  }
}

function cloturer(partie: Partie, niveau: Niveau, jour: string): Partie {
  const bonnes = partie.reponses.filter((r) => r.phase === 'defi' && r.correcte).length;
  const resultat = partie.defiLance ? score(bonnes, niveau.defi.exerciceIds.length) : 0;
  const reussie = partie.defiLance && resultat >= niveau.defi.scoreMinimum;
  const xp = partie.reponses
    .filter((r) => r.correcte)
    .reduce((somme, r) => somme + (niveau.exercices.find((e) => e.id === r.exerciceId)?.xpRecompense ?? 0), 0);
  return { ...partie, finie: true, jour, score: resultat, reussie, xpGagnes: reussie ? xp : 0 };
}

export function repondre(partie: Partie, niveau: Niveau, valeur: string, maintenant: number, jour: string): Partie {
  const courant = exerciceCourant(partie, niveau);
  if (!courant) return partie;
  const phase = partie.defiLance ? 'defi' : 'exercices';
  const correcte = verifier(courant.exercice, valeur);
  const suite: Partie = {
    ...partie,
    updatedAt: maintenant,
    viesRestantes: partie.viesRestantes - (!correcte && phase === 'exercices' ? 1 : 0),
    reponses: [...partie.reponses, { exerciceId: courant.exercice.id, phase, valeur, correcte }],
  };
  const perdue = suite.viesRestantes <= 0;
  const defiFini = phase === 'defi' && nombre(suite, 'defi') >= niveau.defi.exerciceIds.length;
  return perdue || defiFini ? cloturer(suite, niveau, jour) : suite;
}
