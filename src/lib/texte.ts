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
