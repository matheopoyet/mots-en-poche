// Ce qui se déduit des parties (CtrlRecompense dans les diagrammes).
import type { Niveau, Partie } from '../../db/types';
import { serie } from '../../lib/dates';
import { etoiles } from '../../lib/regles';

export interface EtatNiveau {
  etat: 'VERROUILLE' | 'DEBLOQUE' | 'TERMINE';
  etoiles: number;
  meilleurScore: number;
}

export function etatsDesNiveaux(niveaux: Niveau[], parties: Partie[]): EtatNiveau[] {
  let ouvert = true;
  return niveaux.map((n) => {
    const reussies = parties.filter((p) => p.niveau === n.numero && p.reussie);
    const meilleurScore = Math.max(0, ...reussies.map((p) => p.score ?? 0));
    const etat = reussies.length ? 'TERMINE' : ouvert ? 'DEBLOQUE' : 'VERROUILLE';
    ouvert = reussies.length > 0;
    return { etat, meilleurScore, etoiles: reussies.length ? etoiles(meilleurScore, n.defi.scoreMinimum) : 0 };
  });
}

export function bilan(parties: Partie[], aujourdhui: string): { xp: number; serie: number } {
  return {
    xp: parties.reduce((somme, p) => somme + (p.xpGagnes ?? 0), 0),
    serie: serie(parties.filter((p) => p.reussie).map((p) => p.jour!), aujourdhui),
  };
}
