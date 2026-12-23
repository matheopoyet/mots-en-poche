import { useEffect, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { base } from '../../db/schema';
import type { Niveau, Partie } from '../../db/types';
import { jourDe } from '../../lib/dates';
import { CarteObjectif } from '../objectif/CarteObjectif';
import { Rappel } from '../sauvegarde/Rappel';
import { THEMES } from '../catalogue/mots';
import { nouveautesDesNiveaux } from '../lecons/suivi';
import { NIVEAUX } from '../catalogue/niveaux';
import { Etoiles } from './Etoiles';
import { Cadenas, Coche, iconeDuTheme } from './icones';
import { bilan, etatsDesNiveaux, type EtatNiveau } from './progression';

// Le chemin serpente sur toute la carte. Distances en px ; position horizontale en % selon le rang.
const BANDEAU = 72;
const ECART = 20;
const LIGNE = 168;
const ECART_FERME = 24;
const X = [50, 24, 50, 76];
// Nombre de thèmes ouverts au départ : celui en cours et les deux suivants.
const OUVERTS_AU_DEPART = 3;

interface Pas {
  n: Niveau;
  etat: EtatNiveau;
}

interface Noeud extends Pas {
  x: number;
  y: number;
}

export function EcranCarteNiveaux() {
  const parties = useLiveQuery(() => base.parties.toArray());
  if (!parties) return <h1>Niveaux</h1>;
  return <Carte parties={parties} />;
}

function Carte({ parties }: { parties: Partie[] }) {
  const etats = etatsDesNiveaux(NIVEAUX, parties);
  const total = bilan(parties, jourDe(new Date()));
  const nouveautes = nouveautesDesNiveaux(NIVEAUX, parties);
  const enCours = parties.find((p) => !p.finie);
  // Le niveau mis en avant : celui de la partie en cours, sinon le premier à réussir.
  const actuel =
    NIVEAUX.find((n) => n.numero === enCours?.niveau) ??
    NIVEAUX.find((_, i) => etats[i]!.etat !== 'TERMINE') ??
    NIVEAUX.at(-1)!;
  const rangActuel = THEMES.findIndex((t) => t.id === actuel.themeId);

  const [ouverts, setOuverts] = useState(
    () => new Set(THEMES.slice(rangActuel, rangActuel + OUVERTS_AU_DEPART).map((t) => t.id)),
  );
  const basculer = (id: string) =>
    setOuverts((avant) => {
      const apres = new Set(avant);
      if (!apres.delete(id)) apres.add(id);
      return apres;
    });

  // Au retour sur la carte, on se place sur le niveau à jouer (après l'effet de remontée de l'application).
  useEffect(() => {
    if (actuel.numero === 1) return;
    const minuteur = setTimeout(() => document.getElementById('niveau-actuel')?.scrollIntoView({ block: 'center' }), 0);
    return () => clearTimeout(minuteur);
  }, [actuel.numero]);

  // Mise en page : on empile bandeaux et niveaux, le chemin passe d'un niveau visible au suivant.
  let y = 0;
  let rang = 0;
  const blocs = THEMES.map((theme) => {
    const pas: Pas[] = NIVEAUX.flatMap((n, i) => (n.themeId === theme.id ? [{ n, etat: etats[i]! }] : []));
    const haut = y;
    const ouvert = ouverts.has(theme.id);
    const noeuds: Noeud[] = [];
    y += BANDEAU;
    if (ouvert) {
      y += ECART;
      for (const p of pas) {
        noeuds.push({ ...p, x: X[rang++ % X.length]!, y: y + LIGNE / 2 });
        y += LIGNE;
      }
    } else {
      y += ECART_FERME;
    }
    return { theme, pas, haut, ouvert, noeuds };
  });
  const hauteur = y;
  const points = blocs.flatMap((b) => b.noeuds);

  return (
    <>
      <h1>Niveaux</h1>
      <p className="pastilles">
        <span className="pastille">{total.xp} XP</span>
        <span className="pastille">série de {total.serie} {total.serie > 1 ? 'jours' : 'jour'}</span>
      </p>
      <CarteObjectif />
      <Rappel />
      {nouveautes.size > 0 && (
        <p className="carte">
          ✨ Du nouveau sur {nouveautes.size > 1 ? `${nouveautes.size} niveaux` : 'un niveau'} déjà réussi{nouveautes.size > 1 ? 's' : ''}. Ils restent
          validés : refais-les quand tu veux.{' '}
          <a href={`#/niveaux/${[...nouveautes.keys()][0]}`}>Voir le niveau {[...nouveautes.keys()][0]}</a>
        </p>
      )}
      <div className="carte-chemin" style={{ height: hauteur }}>
        <svg className="chemin-trace" viewBox={`0 0 100 ${hauteur}`} preserveAspectRatio="none" aria-hidden="true">
          {points.slice(1).map((suivant, i) => {
            const a = points[i]!;
            const milieu = (a.y + suivant.y) / 2;
            return (
              <path
                key={suivant.n.numero}
                className={suivant.etat.etat === 'VERROUILLE' ? undefined : 'fait'}
                d={`M${a.x} ${a.y} C${a.x} ${milieu} ${suivant.x} ${milieu} ${suivant.x} ${suivant.y}`}
              />
            );
          })}
        </svg>
        {blocs.map(({ theme, pas, haut, ouvert, noeuds }) => {
          const reussis = pas.filter(({ etat }) => etat.etat === 'TERMINE').length;
          const ferme = pas[0]!.etat.etat === 'VERROUILLE';
          return (
            <section key={theme.id} aria-label={theme.nom}>
              <h2 className="bandeau-titre" style={{ top: haut, height: BANDEAU }}>
                <button
                  type="button"
                  className={`bandeau${ferme ? ' ferme' : ''}`}
                  aria-expanded={ouvert}
                  onClick={() => basculer(theme.id)}
                >
                  <span className="theme-icone" aria-hidden="true">{iconeDuTheme(theme.id)}</span>
                  <span className="theme-texte">
                    <span className="theme-nom">{theme.nom}</span>
                    <span className="discret">
                      {reussis} / {pas.length} réussis
                      {pas.some(({ n }) => nouveautes.has(n.numero)) ? ' · ✨ nouveau' : ''}
                    </span>
                    <span className="theme-barre" aria-hidden="true"><i style={{ width: `${(reussis / pas.length) * 100}%` }} /></span>
                  </span>
                </button>
              </h2>
              {noeuds.map(({ n, etat, x, y: cy }) => {
                const estActuel = n.numero === actuel.numero;
                return (
                  <div key={n.numero} className="pas" style={{ left: `${x}%`, top: cy }} id={estActuel ? 'niveau-actuel' : undefined}>
                    <div className="pas-noeud">
                      {estActuel ? (
                        <span className="bulle">{enCours?.niveau === n.numero ? 'Reprendre' : 'Commencer'}</span>
                      ) : (
                        nouveautes.has(n.numero) && <span className="bulle">✨ Nouveau</span>
                      )}
                      {etat.etat === 'VERROUILLE' ? (
                        <span className="noeud verrou" role="img" aria-label={`Niveau ${n.numero}, verrouillé : réussis le niveau ${n.numero - 1} pour l'ouvrir`}>
                          <Cadenas />
                        </span>
                      ) : (
                        <a
                          className={`noeud ${etat.etat === 'TERMINE' ? 'fini' : 'cours'}${estActuel ? ' actuel' : ''}`}
                          href={`#/niveaux/${n.numero}`}
                          aria-label={`Niveau ${n.numero}${etat.etat === 'TERMINE' ? ', réussi' : ''}${nouveautes.has(n.numero) ? ', nouveauté' : ''}`}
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
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
    </>
  );
}
