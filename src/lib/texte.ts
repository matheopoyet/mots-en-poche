/** Ignore la casse, les espaces en trop, la ponctuation finale et le type d'apostrophe. */
export function normaliser(texte: string): string {
  return texte
    .toLowerCase()
    .replace(/[’‘]/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
    .replace(/[\s.!?]+$/, '');
}

/** Pour la recherche : « pere » doit trouver « père ». */
export const sansAccents = (texte: string) => normaliser(texte).normalize('NFD').replace(/\p{M}/gu, '');

/** Nombre minimal d'insertions, suppressions ou remplacements pour passer de a à b. */
export function distance(a: string, b: string): number {
  let avant = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const ligne = [i];
    for (let j = 1; j <= b.length; j++) {
      ligne[j] = Math.min(avant[j]! + 1, ligne[j - 1]! + 1, avant[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1));
    }
    avant = ligne;
  }
  return avant[b.length]!;
}
