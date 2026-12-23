import { useLiveQuery } from 'dexie-react-hooks';
import { base } from '../../db/schema';
import { jourDe } from '../../lib/dates';
import { COURS } from '../catalogue/cours';
import { NIVEAUX } from '../catalogue/niveaux';
import { lireSuivis, nouveautesDesNiveaux, reglesConseillees, reglesVues } from './suivi';

/** Niveau où l'on rencontre chaque cours pour la première fois. */
export const PREMIER_NIVEAU = new Map(
  COURS.map((c) => [c.id, NIVEAUX.find((n) => n.exercices.some((e) => e.coursId === c.id))!.numero]),
);

export function useRegles() {
  return useLiveQuery(async () => {
    const [parties, reglages] = await Promise.all([base.parties.toArray(), base.reglages.toArray()]);
    const aujourdhui = jourDe(new Date());
    const suivis = lireSuivis(reglages);
    const nouvelles = new Set([...nouveautesDesNiveaux(NIVEAUX, parties).values()].flat());
    const conseillees = reglesConseillees(reglesVues(NIVEAUX, parties), nouvelles, suivis, aujourdhui);
    return { aujourdhui, suivis, nouvelles, conseillees };
  });
}
