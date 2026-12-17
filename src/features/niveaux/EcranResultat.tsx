import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef } from 'react';
import { base } from '../../db/schema';
import type { Niveau, Partie } from '../../db/types';
import { etoiles } from '../../lib/regles';
import { BADGES, badgesObtenus } from '../profil/badges';
import { demarrerPartie } from './actions';
import { Etoiles } from './Etoiles';
import { bilan } from './progression';

interface Props {
  niveaux: Niveau[];
  niveau: Niveau;
  partie: Partie;
  aujourdhui: string;
}

export function EcranResultat({ niveaux, niveau, partie, aujourdhui }: Props) {
  const total = useLiveQuery(async () => {
    const parties = await base.parties.toArray();
    const avant = badgesObtenus(parties.filter((p) => p.id !== partie.id));
    const apres = badgesObtenus(parties);
    return { ...bilan(parties, aujourdhui), badges: BADGES.filter((b) => apres.has(b.id) && !avant.has(b.id)) };
  }, [aujourdhui, partie.id]);
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  const suivant = niveaux[niveaux.indexOf(niveau) + 1];
  const plusDeVies = partie.viesRestantes <= 0;

  return (
    <div className="liste">
      <h1 ref={ref} tabIndex={-1}>{partie.reussie ? 'Niveau réussi' : plusDeVies ? 'Plus de vies' : 'Défi échoué'}</h1>
      {partie.reussie ? (
        <div className="carte juste">
          <Etoiles nombre={etoiles(partie.score!, niveau.defi.scoreMinimum)} />
          <p>Défi : {partie.score} % · +{partie.xpGagnes} XP</p>
          {total && <p>Total : {total.xp} XP · série de {total.serie} {total.serie > 1 ? 'jours' : 'jour'}</p>}
          {total?.badges.map((b) => <p key={b.id}>🏅 Nouveau badge : <strong>{b.nom}</strong></p>)}
        </div>
      ) : (
        <p className="carte faux">
          {plusDeVies ? 'Revois le vocabulaire et les règles, puis retente.' : `Défi : ${partie.score} %, il fallait ${niveau.defi.scoreMinimum} %.`}
          {' '}Pas d'XP cette fois.
        </p>
      )}
      {partie.reussie && suivant && (
        <a className="bouton principal" href={`#/niveaux/${suivant.numero}`}>Aller au niveau {suivant.numero}</a>
      )}
      <button type="button" onClick={() => void demarrerPartie(base, niveaux, niveau)}>Rejouer le niveau</button>
      <a className="bouton" href="#/niveaux">Tous les niveaux</a>
    </div>
  );
}
