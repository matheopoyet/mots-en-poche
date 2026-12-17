// Badges : jamais enregistrés, recalculés à partir des parties (avec leur date d'obtention).
import type { Partie } from '../../db/types';
import { veille } from '../../lib/dates';

export interface Badge {
  id: string;
  nom: string;
  objectif: string;
}

export const BADGES: Badge[] = [
  { id: 'premier', nom: 'Premiers pas', objectif: 'Réussir un niveau' },
  { id: 'moitie', nom: 'À mi-chemin', objectif: 'Réussir 3 niveaux différents' },
  { id: 'complet', nom: 'Sur la lancée', objectif: 'Réussir 6 niveaux différents' },
  { id: 'sansFaute', nom: 'Sans faute', objectif: 'Faire 100 % à un défi' },
  { id: 'regulier', nom: 'Régulier', objectif: 'Réussir un niveau 3 jours de suite' },
  { id: 'assidu', nom: 'Assidu', objectif: 'Réussir un niveau 7 jours de suite' },
  { id: 'xp500', nom: 'Infatigable', objectif: 'Cumuler 500 XP' },
];

/** Identifiant de chaque badge obtenu → jour où l'objectif a été atteint. */
export function badgesObtenus(parties: Partie[]): Map<string, string> {
  const obtenus = new Map<string, string>();
  const niveaux = new Set<number>();
  const jours = new Set<string>();
  let xp = 0;
  const reussies = parties.filter((p) => p.reussie).sort((a, b) => a.updatedAt - b.updatedAt);

  for (const p of reussies) {
    const jour = p.jour!;
    niveaux.add(p.niveau);
    jours.add(jour);
    xp += p.xpGagnes ?? 0;
    let suite = 0;
    for (let j = jour; jours.has(j) && suite < 7; j = veille(j)) suite++;
    const atteints = {
      premier: true,
      moitie: niveaux.size >= 3,
      complet: niveaux.size >= 6,
      sansFaute: p.score === 100,
      regulier: suite >= 3,
      assidu: suite >= 7,
      xp500: xp >= 500,
    };
    for (const [id, atteint] of Object.entries(atteints)) {
      if (atteint && !obtenus.has(id)) obtenus.set(id, jour);
    }
  }
  return obtenus;
}
