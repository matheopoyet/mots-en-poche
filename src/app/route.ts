export const ONGLETS = [
  { nom: 'niveaux', titre: 'Niveaux' },
  { nom: 'lecons', titre: 'Leçons' },
  { nom: 'historique', titre: 'Historique' },
  { nom: 'profil', titre: 'Profil' },
] as const;

export type NomOnglet = (typeof ONGLETS)[number]['nom'];

export interface Route {
  nom: NomOnglet;
  parametre?: string;
  action?: string;
}

/** Lit un hash de la forme #/nom/paramètre/action. Tout nom inconnu renvoie aux niveaux. */
export function lireRoute(hash: string): Route {
  const [nom, parametre, action] = hash.replace(/^#\/?/, '').split('/');
  const onglet = ONGLETS.find((o) => o.nom === nom);
  if (!onglet) return { nom: 'niveaux' };
  if (!parametre) return { nom: onglet.nom };
  return action ? { nom: onglet.nom, parametre, action } : { nom: onglet.nom, parametre };
}
