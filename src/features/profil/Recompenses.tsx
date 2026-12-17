import type { Partie } from '../../db/types';
import { rang } from '../../lib/regles';
import { NIVEAUX } from '../catalogue/niveaux';
import { Etoiles } from '../niveaux/Etoiles';
import { bilan, etatsDesNiveaux } from '../niveaux/progression';
import { BADGES, badgesObtenus } from './badges';

export function Recompenses({ parties, aujourdhui }: { parties: Partie[]; aujourdhui: string }) {
  const { xp, serie } = bilan(parties, aujourdhui);
  const { nom, suivant } = rang(xp);
  const obtenus = badgesObtenus(parties);
  const etats = etatsDesNiveaux(NIVEAUX, parties);
  const termines = NIVEAUX.map((n, i) => ({ numero: n.numero, ...etats[i]! })).filter((n) => n.etat === 'TERMINE');

  return (
    <>
      <div className="carte">
        <p className="phrase"><strong>{nom}</strong></p>
        <p>{xp} XP · série de {serie} {serie > 1 ? 'jours' : 'jour'}</p>
        {suivant && <p className="discret">Encore {suivant.manque} XP pour être {suivant.nom}.</p>}
      </div>
      <h2>Badges</h2>
      <ul className="liste">
        {BADGES.map((b) => {
          const jour = obtenus.get(b.id);
          return (
            <li key={b.id} className={jour ? 'carte juste' : 'carte verrou'}>
              <strong>{jour ? '🏅' : '🔒'} {b.nom}</strong>
              <span className="discret">{b.objectif}</span>
              {jour && <span>Obtenu le {jour.split('-').reverse().join('/')}</span>}
            </li>
          );
        })}
      </ul>
      <h2>Meilleurs scores</h2>
      {termines.length === 0 ? (
        <p className="discret">Réussis un niveau pour voir ton score ici.</p>
      ) : (
        <ul className="liste">
          {termines.map((n) => (
            <li key={n.numero} className="carte">
              <span>Niveau {n.numero} : {n.meilleurScore} %</span>
              <Etoiles nombre={n.etoiles} />
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
