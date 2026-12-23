import { useLiveQuery } from 'dexie-react-hooks';
import { base } from '../../db/schema';
import { jourDe } from '../../lib/dates';
import { THEMES } from '../catalogue/mots';
import { NIVEAUX } from '../catalogue/niveaux';
import { ReglesConseillees } from '../lecons/ReglesConseillees';
import { useRegles } from '../lecons/useRegles';
import { dans, ecartJours, etatSerie, seriesConseillees, type EtatSerie } from './series';

function etat(e: EtatSerie, aujourdhui: string): string {
  if (!e.jouee) return 'Pas encore jouée';
  const maitrises = `${e.maitrises} / ${e.total} maîtrisés`;
  if (e.aRevoir > 0) return `${e.aRevoir} mot${e.aRevoir > 1 ? 's' : ''} à revoir · ${maitrises}`;
  return `Prochaine révision ${e.prochaine ? dans(ecartJours(aujourdhui, e.prochaine)) : 'à venir'} · ${maitrises}`;
}

function Serie({ e, aujourdhui, mise }: { e: EtatSerie; aujourdhui: string; mise?: boolean }) {
  return (
    <li className={`carte serie${e.aRevoir > 0 ? ' a-revoir' : ''}`}>
      <div>
        <strong>{mise ? `${THEMES.find((t) => t.id === e.niveau.themeId)?.nom}, niveau` : 'Niveau'} {e.niveau.numero}</strong>
        <span className="discret">{etat(e, aujourdhui)}</span>
      </div>
      {e.jouee && (
        <a className={`bouton${mise ? ' principal' : ''}`} href={`#/lecons/revision/serie-${e.niveau.numero}`}>
          {e.aRevoir > 0 ? 'Commencer' : 'Refaire'}
        </a>
      )}
    </li>
  );
}

/** Séries conseillées aujourd'hui, puis toutes les séries par chapitre : refaisables quand on veut. */
export function EcranSeries() {
  const cartes = useLiveQuery(() => base.flashcards.toArray());
  const regles = useRegles();
  if (!cartes) return <h1>Réviser</h1>;
  const aujourdhui = jourDe(new Date());
  const parMot = new Map(cartes.map((c) => [c.motId, c]));
  const etats = NIVEAUX.map((n) => etatSerie(n, parMot, aujourdhui));
  const conseillees = seriesConseillees(etats);
  const aRevoir = cartes.filter((c) => c.prochaineRevision <= aujourdhui).length;

  return (
    <>
      <a className="retour" href="#/lecons">← Leçons</a>
      <h1>Réviser</h1>
      <ReglesConseillees regles={regles} />
      {cartes.length === 0 ? (
        <p className="carte">Aucun mot pour l'instant. Joue un niveau : ses 8 mots deviendront une série à réviser.</p>
      ) : (
        <>
          <h2>Mots conseillés aujourd'hui</h2>
          {conseillees.length === 0 ? (
            <p className="carte">Tout est à jour. Reviens demain, ou refais une série ci-dessous pour t'entraîner.</p>
          ) : (
            <>
              <ul className="liste">
                {conseillees.slice(0, 3).map((e) => <Serie key={e.niveau.numero} e={e} aujourdhui={aujourdhui} mise />)}
              </ul>
              <a className="bouton" href="#/lecons/revision/a-revoir">Tous les mots à revoir ({aRevoir})</a>
            </>
          )}
          <h2>Par chapitre</h2>
          {THEMES.map((theme) => {
            const duTheme = etats.filter((e) => e.niveau.themeId === theme.id);
            if (!duTheme.some((e) => e.jouee)) return null;
            return (
              <section key={theme.id}>
                <h3>{theme.nom}</h3>
                <ul className="liste">
                  {duTheme.map((e) => <Serie key={e.niveau.numero} e={e} aujourdhui={aujourdhui} />)}
                </ul>
                {duTheme.length > 1 && <a className="bouton" href={`#/lecons/revision/${theme.id}`}>Tout le chapitre</a>}
              </section>
            );
          })}
        </>
      )}
    </>
  );
}
