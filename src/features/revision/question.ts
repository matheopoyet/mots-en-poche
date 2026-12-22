// Questions de révision : le français est donné, il faut retrouver le mot anglais.
import type { Mot } from '../../db/types';
import { distance, sansAccents } from '../../lib/texte';

export type Format = 'choix' | 'saisie';

/**
 * Les mots fragiles sont proposés en choix (reconnaître) ; dès le palier 2 on écrit le mot (retrouver),
 * ce qui fixe mieux la mémoire. En mode « sans écrire », tout passe en choix.
 */
export function choisirFormat(palier: number, sansEcrire: boolean): Format {
  return sansEcrire || palier < 2 ? 'choix' : 'saisie';
}

export type Verdict = 'exacte' | 'presque' | 'fausse';

/** Une faute de frappe est tolérée dès 5 lettres ; elle compte juste, mais on montre l'orthographe. */
export function verifierSaisie(saisie: string, mot: Pick<Mot, 'anglais' | 'autres'>): Verdict {
  const donnee = sansAccents(saisie);
  if (!donnee) return 'fausse';
  const acceptees = [mot.anglais, ...(mot.autres ?? [])].map(sansAccents);
  if (acceptees.includes(donnee)) return 'exacte';
  return acceptees.some((a) => a.length >= 5 && distance(a, donnee) <= 1) ? 'presque' : 'fausse';
}

function melanger<T>(liste: T[], hasard: () => number): T[] {
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [copie[i], copie[j]] = [copie[j]!, copie[i]!];
  }
  return copie;
}

/** Le bon mot et `nb - 1` mauvais : du même thème d'abord, de longueur voisine, sans doublon ni synonyme. */
export function propositions(mot: Mot, mots: Mot[], nb: number, hasard: () => number = Math.random): string[] {
  const autres = mots.filter((m) => m.id !== mot.id && m.anglais !== mot.anglais && m.francais !== mot.francais);
  const proches = (liste: Mot[]) =>
    melanger(liste, hasard).sort((a, b) => Math.abs(a.anglais.length - mot.anglais.length) - Math.abs(b.anglais.length - mot.anglais.length));
  const memeTheme = proches(autres.filter((m) => m.themeId === mot.themeId));
  const ailleurs = proches(autres.filter((m) => m.themeId !== mot.themeId));
  const mauvais = [...new Set([...memeTheme, ...ailleurs].map((m) => m.anglais))].slice(0, nb - 1);
  return melanger([mot.anglais, ...mauvais], hasard);
}
