import { useLiveQuery } from 'dexie-react-hooks';
import { base } from '../../db/schema';
import { jourDe } from '../../lib/dates';
import { Rappel } from '../sauvegarde/Rappel';
import { THEMES } from '../catalogue/mots';
import { NIVEAUX } from '../catalogue/niveaux';
import { Etoiles } from './Etoiles';
import { Cadenas, Coche, iconeDuTheme } from './icones';
import { bilan, etatsDesNiveaux, type EtatNiveau } from './progression';
import type { Niveau } from '../../db/types';

// Le chemin serpente : hauteur d'un niveau (px) et position horizontale (%) selon le rang.
const LIGNE = 140;
const X = [50, 24, 50, 76];

interface Pas {
  n: Niveau;
  etat: EtatNiveau;
}

const position = (rang: number) => ({ x: X[rang % X.length]!, y: LIGNE * rang + LIGNE / 2 });

function Trace({ pas }: { pas: Pas[] }) {
  return (
    <svg className="chemin-trace" viewBox={`0 0 100 ${LIGNE * pas.length}`} preserveAspectRatio="none" aria-hidden="true">
      {pas.slice(1).map((suivant, i) => {
        const a = position(i);
        const b = position(i + 1);
        const milieu = (a.y + b.y) / 2;
        return (
          <path
            key={suivant.n.numero}
            className={suivant.etat.etat === 'VERROUILLE' ? undefined : 'fait'}
            d={`M${a.x} ${a.y} C${a.x} ${milieu} ${b.x} ${milieu} ${b.x} ${b.y}`}
          />
        );
      })}
    </svg>
  );
}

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
      <p className="pastilles">
        <span className="pastille">{total.xp} XP</span>
        <span className="pastille">série de {total.serie} {total.serie > 1 ? 'jours' : 'jour'}</span>
      </p>
      <Rappel />
      {THEMES.map((theme) => {
        const pas: Pas[] = NIVEAUX.flatMap((n, i) => (n.themeId === theme.id ? [{ n, etat: etats[i]! }] : []));
        const reussis = pas.filter(({ etat }) => etat.etat === 'TERMINE').length;
        const ferme = pas[0]!.etat.etat === 'VERROUILLE';
        return (
          <details key={theme.id} className={`theme-niveaux${ferme ? ' ferme' : ''}`} open={theme.id === actuel.themeId}>
            <summary>
              <span className="theme-icone" aria-hidden="true">{iconeDuTheme(theme.id)}</span>
              <span className="theme-texte">
                <h2>{theme.nom}</h2>
                <span className="discret">{reussis} / {pas.length} réussis</span>
                <span className="theme-barre" aria-hidden="true"><i style={{ width: `${(reussis / pas.length) * 100}%` }} /></span>
              </span>
            </summary>
            <ul className="chemin" style={{ height: LIGNE * pas.length }}>
              <Trace pas={pas} />
              {pas.map(({ n, etat }, rang) => {
                const { x, y } = position(rang);
                const estActuel = n.numero === actuel.numero;
                return (
                  <li key={n.numero} className="pas" style={{ left: `${x}%`, top: y }}>
                    <div className="pas-noeud">
                      {estActuel && <span className="bulle">{enCours?.niveau === n.numero ? 'Reprendre' : 'Commencer'}</span>}
                      {etat.etat === 'VERROUILLE' ? (
                        <span className="noeud verrou" role="img" aria-label={`Niveau ${n.numero}, verrouillé : réussis le niveau ${n.numero - 1} pour l'ouvrir`}>
                          <Cadenas />
                        </span>
                      ) : (
                        <a
                          className={`noeud ${etat.etat === 'TERMINE' ? 'fini' : 'cours'}${estActuel ? ' actuel' : ''}`}
                          href={`#/niveaux/${n.numero}`}
                          aria-label={`Niveau ${n.numero}${etat.etat === 'TERMINE' ? ', réussi' : ''}`}
                        >
                          {etat.etat === 'TERMINE' ? <Coche /> : n.numero}
                        </a>
                      )}
                    </div>
                    <div className="pas-info">
                      {etat.etat === 'TERMINE' && <Etoiles nombre={etat.etoiles} />}
                      {etat.etat === 'DEBLOQUE' && (
                        <span className="discret">{n.motIds.length} mots · {n.exercices.length} exercices · {n.nbVies} vies</span>
                      )}
                      {etat.etat === 'VERROUILLE' && <span className="discret">Niveau {n.numero}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          </details>
        );
      })}
    </>
  );
}
