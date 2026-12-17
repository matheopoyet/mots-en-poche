import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { base } from '../../db/schema';
import { MOTS, THEMES } from '../catalogue/mots';
import { classerParTheme, LIBELLES } from './historique';

export function EcranHistorique() {
  const cartes = useLiveQuery(() => base.flashcards.toArray());
  const [recherche, setRecherche] = useState('');
  if (!cartes) return <h1>Historique</h1>;
  const groupes = classerParTheme(cartes, MOTS, THEMES, recherche);

  return (
    <>
      <h1>Historique</h1>
      {cartes.length === 0 ? (
        <p className="carte">Aucun mot pour l'instant. Joue un niveau pour en découvrir.</p>
      ) : (
        <>
          <div className="liste">
            <label htmlFor="recherche">Rechercher un mot</label>
            <input id="recherche" type="search" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
          </div>
          {groupes.length === 0 && <p role="status">Aucun mot ne correspond.</p>}
          {groupes.map(({ theme, lignes }) => (
            <section key={theme.id}>
              <h2>{theme.nom}</h2>
              <ul className="liste">
                {lignes.map(({ mot, carte }) => (
                  <li key={mot.id}>
                    <a className="carte" href={`#/historique/${mot.id}`}>
                      <strong lang="en">{mot.anglais}</strong>
                      <span>{mot.francais}</span>
                      <span className="discret">{LIBELLES[carte.maitrise]}</span>
                    </a>
                  </li>
                ))}
              </ul>
              <a className="bouton" href={`#/lecons/revision/${theme.id}`}>Réviser « {theme.nom} »</a>
            </section>
          ))}
        </>
      )}
    </>
  );
}
