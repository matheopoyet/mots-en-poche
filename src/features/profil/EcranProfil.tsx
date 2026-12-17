import { useLiveQuery } from 'dexie-react-hooks';
import { useMemo } from 'react';
import { base } from '../../db/schema';
import { jourDe } from '../../lib/dates';
import { xpParSemaine } from '../../lib/semaines';
import { MesDonnees } from '../sauvegarde/MesDonnees';
import { GraphiqueXp } from './GraphiqueXp';
import { Recompenses } from './Recompenses';
import { Reglages } from './Reglages';

export function EcranProfil() {
  const parties = useLiveQuery(() => base.parties.toArray());
  const debut = useLiveQuery(async () => (await base.reglages.get('debutSemaine'))?.valeur === 'dimanche' ? 'dimanche' : 'lundi');
  const aujourdhui = jourDe(new Date());
  const semaines = useMemo(
    () => (parties && debut ? xpParSemaine(parties, aujourdhui, debut) : undefined),
    [parties, debut, aujourdhui],
  );

  return (
    <>
      <h1>Profil</h1>
      {parties && <Recompenses parties={parties} aujourdhui={aujourdhui} />}
      <h2>XP par semaine</h2>
      {semaines && <GraphiqueXp semaines={semaines} />}
      <h2>Réglages</h2>
      <Reglages />
      <h2>Mes données</h2>
      <MesDonnees />
    </>
  );
}
