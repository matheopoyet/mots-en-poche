import { ajouterJours } from './dates';

export type DebutSemaine = 'lundi' | 'dimanche';

export function debutDeSemaine(jour: string, debut: DebutSemaine): string {
  const [a, m, j] = jour.split('-').map(Number) as [number, number, number];
  const rangDuJour = new Date(a, m - 1, j).getDay(); // 0 = dimanche
  return ajouterJours(jour, -(debut === 'lundi' ? (rangDuJour + 6) % 7 : rangDuJour));
}

/** XP des n dernières semaines, semaine en cours comprise, de la plus ancienne à la plus récente. */
export function xpParSemaine(
  gains: { jour?: string; xpGagnes?: number }[],
  aujourdhui: string,
  debut: DebutSemaine,
  n = 8,
): { semaine: string; xp: number }[] {
  const courante = debutDeSemaine(aujourdhui, debut);
  const semaines = Array.from({ length: n }, (_, i) => ({ semaine: ajouterJours(courante, -7 * (n - 1 - i)), xp: 0 }));
  const parDebut = new Map(semaines.map((s) => [s.semaine, s]));
  for (const g of gains) {
    const s = g.jour ? parDebut.get(debutDeSemaine(g.jour, debut)) : undefined;
    if (s) s.xp += g.xpGagnes ?? 0;
  }
  return semaines;
}
