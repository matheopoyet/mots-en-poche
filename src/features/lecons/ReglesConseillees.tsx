import { COURS } from '../catalogue/cours';
import type { useRegles } from './useRegles';

/** Les trois règles les plus urgentes, à pratiquer en phrases. */
export function ReglesConseillees({ regles }: { regles: ReturnType<typeof useRegles> }) {
  if (!regles?.conseillees.length) return null;
  return (
    <>
      <h2>Règles à pratiquer</h2>
      <ul className="liste">
        {regles.conseillees.slice(0, 3).map((id) => (
          <li key={id} className="carte serie a-revoir">
            <div>
              <strong>{COURS.find((c) => c.id === id)!.titre}</strong>
              <span className="discret">{regles.nouvelles.has(id) && !regles.suivis.has(id) ? 'Nouveau' : 'À revoir en phrases'}</span>
            </div>
            <a className="bouton principal" href={`#/lecons/${id}/pratique`}>Commencer</a>
          </li>
        ))}
      </ul>
    </>
  );
}
