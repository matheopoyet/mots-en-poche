/** Ce qu'on vient de gagner, en comparant deux états successifs. */
export interface Acquis {
  badges: string[];
  objectifAtteint: boolean;
  jour: string;
}

export function nouveautes(avant: Acquis, apres: Acquis): { badges: string[]; objectif: boolean } {
  return {
    badges: apres.badges.filter((b) => !avant.badges.includes(b)),
    // Un changement de jour n'est pas une victoire.
    objectif: avant.jour === apres.jour && !avant.objectifAtteint && apres.objectifAtteint,
  };
}
