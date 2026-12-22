import { useLiveQuery } from 'dexie-react-hooks';
import { base } from '../../db/schema';
import { jourDe } from '../../lib/dates';
import { lireHeure, lireObjectif, secondesParJour } from '../../lib/objectif';

/** Réglages de l'objectif et temps passé par jour ; indéfini le temps de la lecture de la base. */
export function useObjectif() {
  const lignes = useLiveQuery(() => base.reglages.toArray());
  if (!lignes) return undefined;
  const valeur = (cle: string) => lignes.find((l) => l.cle === cle)?.valeur;
  return {
    minutes: lireObjectif(valeur('objectifMinutes')),
    heure: lireHeure(valeur('heureRappel')),
    debut: valeur('debutSemaine') === 'dimanche' ? ('dimanche' as const) : ('lundi' as const),
    secondes: secondesParJour(lignes),
    aujourdhui: jourDe(new Date()),
  };
}
