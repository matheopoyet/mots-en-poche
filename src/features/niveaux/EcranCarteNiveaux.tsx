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
  // Le thème ouvert : celui de la partie en cours, sinon du premier niveau à réussir.
  const actuel =
    NIVEAUX.find((n) => n.numero === enCours?.niveau) ??
    NIVEAUX.find((_, i) => etats[i]!.etat !== 'TERMINE') ??
    NIVEAUX.at(-1)!;

  return (
    <>
      <h1>Niveaux</h1>
      <p className="discret">{total.xp} XP · série de {total.serie} {total.serie > 1 ? 'jours' : 'jour'}</p>
      <Rappel />
      {THEMES.map((theme) => {
        const niveaux = NIVEAUX.flatMap((n, i) => (n.themeId === theme.id ? [{ n, etat: etats[i]! }] : []));
        const reussis = niveaux.filter(({ etat }) => etat.etat === 'TERMINE').length;
        return (
          <details key={theme.id} className="theme-niveaux" open={theme.id === actuel.themeId}>
            <summary>
              <h2>{theme.nom}</h2>
              <span className="discret">{reussis} / {niveaux.length} réussis</span>
            </summary>
            <ul className="liste">
              {niveaux.map(({ n, etat }) => (
                <li key={n.numero}>
                  {etat.etat === 'VERROUILLE' ? (
                    <div className="carte discret verrou">
                      <strong>Niveau {n.numero}</strong>
                      <span>🔒 Réussis le niveau {n.numero - 1} pour l'ouvrir</span>
                    </div>
                  ) : (
                    <a className="carte" href={`#/niveaux/${n.numero}`}>
                      <strong>Niveau {n.numero}</strong>
                      <span className="discret">{n.motIds.length} mots · {n.exercices.length} exercices · {n.nbVies} vies</span>
                      {etat.etat === 'TERMINE' && <Etoiles nombre={etat.etoiles} />}
                      {enCours?.niveau === n.numero && <span>Partie en cours</span>}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </details>
        );
      })}
    </>
  );
}
