// Règles croisées, nouveautés et calendrier de révision des règles.
import type { Niveau, Partie } from '../../db/types';
import { ajouterJours } from '../../lib/dates';
import { INTERVALLES } from '../../lib/regles';
import { etatsDesNiveaux } from '../niveaux/progression';

export interface SuiviRegle {
  palier: number;
  prochaine: string;
}

/** Rangé dans les réglages : la sauvegarde le prend donc en compte sans changer de format. */
export const cleSuivi = (coursId: string) => `regle:${coursId}`;

export function lireSuivis(reglages: { cle: string; valeur: string }[]): Map<string, SuiviRegle> {
  return new Map(
    reglages.filter((r) => r.cle.startsWith('regle:')).map((r) => [r.cle.slice(6), JSON.parse(r.valeur) as SuiviRegle]),
  );
}

/**
 * Après une série sur une règle. Sans faute à l'échéance : on espace davantage. Une faute : on revoit demain.
 * Plusieurs : on repart du début. S'entraîner en avance ne fait pas monter.
 */
export function noterRegle(avant: SuiviRegle | undefined, fautes: number, aujourdhui: string): SuiviRegle {
  const palier = avant?.palier ?? 0;
  const demain = ajouterJours(aujourdhui, 1);
  if (fautes > 1) return { palier: 0, prochaine: demain };
  if (fautes === 1) return { palier, prochaine: demain };
  if (avant && avant.prochaine > aujourdhui) return avant;
  const suivant = Math.min(palier + 1, INTERVALLES.length);
  return { palier: suivant, prochaine: ajouterJours(aujourdhui, INTERVALLES[suivant - 1]!) };
}

/** Règles rencontrées en jouant : au moins une de leurs questions a reçu une réponse. */
export function reglesVues(niveaux: Niveau[], parties: Partie[]): Set<string> {
  const coursDe = new Map(niveaux.flatMap((n) => n.exercices.flatMap((e) => (e.coursId ? [[e.id, e.coursId] as const] : []))));
  return new Set(parties.flatMap((p) => p.reponses.flatMap((r) => coursDe.get(r.exerciceId) ?? [])));
}

/** Niveaux déjà réussis qui ont reçu depuis des questions jamais vues : numéro → cours concernés. */
export function nouveautesDesNiveaux(niveaux: Niveau[], parties: Partie[]): Map<number, string[]> {
  const etats = etatsDesNiveaux(niveaux, parties);
  const repondus = new Set(parties.flatMap((p) => p.reponses.map((r) => r.exerciceId)));
  return new Map(
    niveaux.flatMap((n, i) => {
      if (etats[i]!.etat !== 'TERMINE') return [];
      const cours = n.exercices.filter((e) => e.ajout && !repondus.has(e.id)).map((e) => e.coursId!);
      return cours.length ? [[n.numero, [...new Set(cours)]] as const] : [];
    }),
  );
}

/**
 * Règles à pratiquer aujourd'hui, les plus urgentes d'abord : nouveautés jamais travaillées,
 * puis échéances dépassées, puis règles croisées jamais travaillées.
 */
export function reglesConseillees(
  vues: Set<string>,
  nouvelles: Set<string>,
  suivis: Map<string, SuiviRegle>,
  aujourdhui: string,
): string[] {
  const rang = (id: string) => {
    const s = suivis.get(id);
    if (!s) return nouvelles.has(id) ? 0 : 2;
    return 1;
  };
  return [...new Set([...nouvelles, ...vues])]
    .filter((id) => (suivis.get(id)?.prochaine ?? '') <= aujourdhui)
    .sort((a, b) => rang(a) - rang(b) || (suivis.get(a)?.prochaine ?? '').localeCompare(suivis.get(b)?.prochaine ?? ''));
}
