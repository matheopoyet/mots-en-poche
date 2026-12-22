// Règles provisoires validées, regroupées ici pour être changées facilement (voir docs/Recap.md).

export function score(bonnes: number, total: number): number {
  return total === 0 ? 0 : Math.round((bonnes / total) * 100);
}

export function etoiles(scoreDefi: number, scoreMinimum: number): 0 | 1 | 2 | 3 {
  if (scoreDefi < scoreMinimum) return 0;
  if (scoreDefi === 100) return 3;
  return scoreDefi >= 80 ? 2 : 1;
}

/** Jours avant la prochaine révision, selon le nombre de réussites à l'échéance d'affilée. */
export const INTERVALLES = [1, 3, 7, 14, 30, 60, 120] as const;
/** À partir de ce palier, le mot est considéré comme maîtrisé. */
export const PALIER_MAITRISE = 4;
/**
 * Sans jamais avoir écrit le mot, on ne dépasse pas ce palier : reconnaître parmi des choix
 * est plus facile que retrouver le mot, donc ça ne prouve pas la maîtrise.
 */
export const PALIER_SANS_ECRIT = 3;

/** Associer des paires et écrire une phrase dictée prennent plus de temps : chrono doublé. */
export function dureeQuestion(base: number, type: string): number {
  return type === 'AssociationPaires' || type === 'ComprehensionOrale' ? base * 2 : base;
}

export const RANGS = [
  { nom: 'Débutant', xp: 0 },
  { nom: 'Apprenti', xp: 200 },
  { nom: 'Confirmé', xp: 600 },
  { nom: 'Expert', xp: 1200 },
] as const;

export function rang(xp: number): { nom: string; suivant?: { nom: string; manque: number } } {
  const i = RANGS.findLastIndex((r) => xp >= r.xp);
  const suivant = RANGS[i + 1];
  return { nom: RANGS[i]!.nom, suivant: suivant && { nom: suivant.nom, manque: suivant.xp - xp } };
}
