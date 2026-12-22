// Séries de révision : une série = les mots d'un niveau. Le calendrier reste carte par carte ;
// la série résume combien de ses mots sont à revoir.
import type { Flashcard, Niveau } from '../../db/types';

export interface EtatSerie {
  niveau: Niveau;
  /** Au moins un mot de la série a déjà été découvert. */
  jouee: boolean;
  total: number;
  aRevoir: number;
  maitrises: number;
  /** Date la plus proche parmi les mots pas encore à échéance. */
  prochaine?: string;
}

export function etatSerie(niveau: Niveau, cartes: Map<string, Flashcard>, aujourdhui: string): EtatSerie {
  const siennes = niveau.motIds.flatMap((id) => cartes.get(id) ?? []);
  const futures = siennes.filter((c) => c.prochaineRevision > aujourdhui).map((c) => c.prochaineRevision).sort();
  return {
    niveau,
    jouee: siennes.length > 0,
    total: niveau.motIds.length,
    aRevoir: siennes.filter((c) => c.prochaineRevision <= aujourdhui).length,
    maitrises: siennes.filter((c) => c.maitrise === 'MAITRISE').length,
    prochaine: futures[0],
  };
}

/** Séries ayant des mots à revoir : les plus chargées d'abord, puis dans l'ordre du parcours. */
export function seriesConseillees(etats: EtatSerie[]): EtatSerie[] {
  return etats
    .filter((e) => e.aRevoir > 0)
    .sort((a, b) => b.aRevoir - a.aRevoir || a.niveau.numero - b.niveau.numero);
}

export function ecartJours(depuis: string, jusqua: string): number {
  const t = (j: string) => {
    const [a, m, d] = j.split('-').map(Number) as [number, number, number];
    return Date.UTC(a, m - 1, d);
  };
  return Math.round((t(jusqua) - t(depuis)) / 86_400_000);
}

export function dans(jours: number): string {
  return jours <= 0 ? "aujourd'hui" : jours === 1 ? 'demain' : `dans ${jours} jours`;
}
