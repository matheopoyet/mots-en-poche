import { useLiveQuery } from 'dexie-react-hooks';
import { BoutonEcouter } from '../../app/BoutonEcouter';
import { base } from '../../db/schema';
import type { Niveau } from '../../db/types';
import { COURS } from '../catalogue/cours';
import { MOTS, THEMES } from '../catalogue/mots';
import { nouveautesDesNiveaux } from '../lecons/suivi';
import { NIVEAUX } from '../catalogue/niveaux';
import { demarrerPartie } from './actions';
import { etatsDesNiveaux } from './progression';

export function EcranVocabulaire({ niveau }: { niveau: Niveau }) {
  const parties = useLiveQuery(() => base.parties.toArray());
  const enCours = parties?.find((p) => !p.finie);
  const verrouille = parties && etatsDesNiveaux(NIVEAUX, parties)[NIVEAUX.indexOf(niveau)]!.etat === 'VERROUILLE';
  const titre = `Niveau ${niveau.numero} · ${THEMES.find((t) => t.id === niveau.themeId)!.nom}`;

  const nouveaux = (parties && nouveautesDesNiveaux(NIVEAUX, parties).get(niveau.numero)) ?? [];
  const reussi = parties?.some((p) => p.niveau === niveau.numero && p.reussie);
  const regles = COURS.filter((c) => niveau.exercices.some((e) => e.coursId === c.id));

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
          {nouveaux.length > 0 && (
            <p className="carte">
              ✨ Nouveau : {nouveaux.map((id) => COURS.find((c) => c.id === id)!.titre).join(', ')}. Ton niveau reste validé :
              refais-le pour répondre aux nouvelles questions.
            </p>
          )}
          {enCours && enCours.niveau !== niveau.numero && (
            <p className="carte">Commencer ici abandonne ta partie du niveau {enCours.niveau}.</p>
          )}
          <button type="button" className="principal large" onClick={() => void commencer()} disabled={!parties}>
            {enCours?.niveau === niveau.numero ? 'Reprendre les exercices' : reussi ? 'Refaire le niveau' : 'Commencer les exercices'}
          </button>
          <h2>Règles de ce niveau</h2>
          <ul className="liste">
            {regles.map((c) => (
              <li key={c.id}>
                <a className="carte" href={`#/lecons/${c.id}`}>{c.titre}</a>
              </li>
            ))}
          </ul>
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
