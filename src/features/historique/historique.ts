// CtrlHistorique : les mots appris sont les flashcards, regroupées par thème.
import type { Flashcard, Mot, Theme } from '../../db/types';
import { sansAccents } from '../../lib/texte';

export const LIBELLES: Record<Flashcard['maitrise'], string> = {
  NOUVEAU: 'Nouveau',
  A_REVOIR: 'À revoir',
  EN_COURS: 'En cours',
  MAITRISE: 'Maîtrisé',
};

export interface Groupe {
  theme: Theme;
  lignes: { mot: Mot; carte: Flashcard }[];
}

export function classerParTheme(cartes: Flashcard[], mots: Mot[], themes: Theme[], recherche = ''): Groupe[] {
  const cherche = sansAccents(recherche);
  const parMot = new Map(cartes.map((c) => [c.motId, c]));
  return themes
    .map((theme) => ({
      theme,
      lignes: mots
        .filter((m) => m.themeId === theme.id && parMot.has(m.id))
        .filter((m) => sansAccents(m.anglais).includes(cherche) || sansAccents(m.francais).includes(cherche))
        .sort((a, b) => a.anglais.localeCompare(b.anglais))
        .map((mot) => ({ mot, carte: parMot.get(mot.id)! })),
    }))
    .filter((g) => g.lignes.length > 0);
}
