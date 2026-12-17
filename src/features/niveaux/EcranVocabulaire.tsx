import { useLiveQuery } from 'dexie-react-hooks';
import { BoutonEcouter } from '../../app/BoutonEcouter';
import { base } from '../../db/schema';
import type { Niveau } from '../../db/types';
import { MOTS, THEMES } from '../catalogue/mots';
import { NIVEAUX } from '../catalogue/niveaux';
import { demarrerPartie } from './actions';
import { etatsDesNiveaux } from './progression';

export function EcranVocabulaire({ niveau }: { niveau: Niveau }) {
  const parties = useLiveQuery(() => base.parties.toArray());
  const enCours = parties?.find((p) => !p.finie);
  const verrouille = parties && etatsDesNiveaux(NIVEAUX, parties)[NIVEAUX.indexOf(niveau)]!.etat === 'VERROUILLE';
  const titre = `Niveau ${niveau.numero} · ${THEMES.find((t) => t.id === niveau.themeId)!.nom}`;

  async function commencer() {
    await demarrerPartie(base, NIVEAUX, niveau);
    location.hash = `#/niveaux/${niveau.numero}/jouer`;
  }

  return (
    <>
      <a className="retour" href="#/niveaux">← Tous les niveaux</a>
      <h1>{titre}</h1>
      {verrouille ? (
        <p className="carte">🔒 Réussis d'abord le niveau {niveau.numero - 1}.</p>
      ) : (
        <>
          <p className="discret">{niveau.nbVies} vies · défi à {niveau.defi.scoreMinimum} %</p>
          {enCours && enCours.niveau !== niveau.numero && (
            <p className="carte">Commencer ici abandonne ta partie du niveau {enCours.niveau}.</p>
          )}
          <button type="button" className="principal large" onClick={() => void commencer()} disabled={!parties}>
            {enCours?.niveau === niveau.numero ? 'Reprendre les exercices' : 'Commencer les exercices'}
          </button>
          <h2>Vocabulaire</h2>
          <ul className="liste">
            {MOTS.filter((m) => niveau.motIds.includes(m.id)).map((m) => (
              <li key={m.id} className="carte">
                <strong lang="en">{m.anglais}</strong>
                <span>{m.francais}</span>
                <span className="discret" lang="en">{m.exemple}</span>
                <BoutonEcouter texte={m.anglais} libelle={`Écouter ${m.anglais}`} />
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
