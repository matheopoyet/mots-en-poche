import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState } from 'react';
import { base } from '../db/schema';
import { useObjectif } from '../features/objectif/useObjectif';
import { BADGES, badgesObtenus } from '../features/profil/badges';
import { nouveautes, type Acquis } from '../lib/recompenses';
import { jouer } from './sons';

/** Petit message avec un son quand l'objectif du jour est atteint ou qu'un badge arrive. */
export function AlerteRecompenses() {
  const parties = useLiveQuery(() => base.parties.toArray());
  const o = useObjectif();
  const avant = useRef<Acquis>(undefined);
  const [message, setMessage] = useState<string>();

  const badges = parties ? [...badgesObtenus(parties).keys()] : undefined;
  const atteint = o ? (o.secondes[o.aujourdhui] ?? 0) >= o.minutes * 60 : undefined;
  const cle = badges && o ? `${badges.join()}|${atteint}|${o.aujourdhui}` : undefined;

  useEffect(() => {
    if (!cle || !badges || !o) return;
    const apres: Acquis = { badges, objectifAtteint: !!atteint, jour: o.aujourdhui };
    const gagne = avant.current && nouveautes(avant.current, apres);
    avant.current = apres;
    if (!gagne || (!gagne.badges.length && !gagne.objectif)) return;
    const textes = [
      ...(gagne.objectif ? ['🎉 Objectif du jour atteint'] : []),
      ...gagne.badges.map((id) => `🏅 Nouveau badge : ${BADGES.find((b) => b.id === id)!.nom}`),
    ];
    // On laisse finir le son de la réponse ou du niveau avant celui de la récompense.
    const debut = setTimeout(() => {
      setMessage(textes.join(' · '));
      jouer('recompense');
    }, 1500);
    return () => clearTimeout(debut);
    // La clé résume tout ce que l'effet lit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cle]);

  useEffect(() => {
    if (!message) return;
    const fin = setTimeout(() => setMessage(undefined), 5000);
    return () => clearTimeout(fin);
  }, [message]);

  return <div role="status" className={message ? 'alerte' : undefined}>{message}</div>;
}
