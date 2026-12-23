import type { Cours } from '../../db/types';
import { dans, ecartJours } from '../revision/series';
import { ContenuCours } from './ContenuCours';
import { useRegles } from './useRegles';

export function EcranCours({ cours }: { cours: Cours }) {
  const regles = useRegles();
  const suivi = regles?.suivis.get(cours.id);
  return (
    <>
      <a className="retour" href="#/lecons">← Toutes les leçons</a>
      <h1>{cours.titre}</h1>
      <ContenuCours cours={cours} />
      <a className="bouton principal" href={`#/lecons/${cours.id}/pratique`}>S'entraîner avec des phrases</a>
      {regles && suivi && suivi.prochaine > regles.aujourdhui && (
        <p className="discret">Prochaine révision conseillée {dans(ecartJours(regles.aujourdhui, suivi.prochaine))}.</p>
      )}
    </>
  );
}
