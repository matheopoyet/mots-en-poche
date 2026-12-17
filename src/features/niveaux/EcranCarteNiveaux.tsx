import { useLiveQuery } from 'dexie-react-hooks';
import { base } from '../../db/schema';
import { jourDe } from '../../lib/dates';
import { Rappel } from '../sauvegarde/Rappel';
import { THEMES } from '../catalogue/mots';
import { NIVEAUX } from '../catalogue/niveaux';
import { Etoiles } from './Etoiles';
import { bilan, etatsDesNiveaux } from './progression';

export function EcranCarteNiveaux() {
  const parties = useLiveQuery(() => base.parties.toArray());
  if (!parties) return <h1>Niveaux</h1>;
  const etats = etatsDesNiveaux(NIVEAUX, parties);
  const total = bilan(parties, jourDe(new Date()));
  const enCours = parties.find((p) => !p.finie);

  return (
    <>
      <h1>Niveaux</h1>
      <p className="discret">{total.xp} XP · série de {total.serie} {total.serie > 1 ? 'jours' : 'jour'}</p>
      <Rappel />
      <ul className="liste">
        {NIVEAUX.map((n, i) => {
          const etat = etats[i]!;
          const titre = <strong>Niveau {n.numero} · {THEMES.find((t) => t.id === n.themeId)!.nom}</strong>;
          return (
            <li key={n.numero}>
              {etat.etat === 'VERROUILLE' ? (
                <div className="carte discret verrou">
                  {titre}
                  <span>🔒 Réussis le niveau {n.numero - 1} pour l'ouvrir</span>
                </div>
              ) : (
                <a className="carte" href={`#/niveaux/${n.numero}`}>
                  {titre}
                  <span className="discret">{n.motIds.length} mots · {n.exercices.length} exercices · {n.nbVies} vies</span>
                  {etat.etat === 'TERMINE' && <Etoiles nombre={etat.etoiles} />}
                  {enCours?.niveau === n.numero && <span>Partie en cours</span>}
                </a>
              )}
            </li>
          );
        })}
      </ul>
    </>
  );
}
