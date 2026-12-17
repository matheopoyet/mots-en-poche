/** Jour local au format AAAA-MM-JJ. */
export function jourDe(date: Date): string {
  const deux = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}`;
}

export function veille(jour: string): string {
  const [a, m, j] = jour.split('-').map(Number) as [number, number, number];
  return jourDe(new Date(a, m - 1, j - 1));
}

/** Jours consécutifs d'activité ; la série reste vivante tant que la veille est active. */
export function serie(jours: string[], aujourdhui: string): number {
  const actifs = new Set(jours);
  let jour = actifs.has(aujourdhui) ? aujourdhui : veille(aujourdhui);
  let total = 0;
  while (actifs.has(jour)) {
    total++;
    jour = veille(jour);
  }
  return total;
}

export function ajouterJours(jour: string, n: number): string {
  const [a, m, j] = jour.split('-').map(Number) as [number, number, number];
  return jourDe(new Date(a, m - 1, j + n));
}
