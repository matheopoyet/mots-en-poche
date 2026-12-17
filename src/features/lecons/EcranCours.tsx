import type { Cours } from '../../db/types';
import { ContenuCours } from './ContenuCours';

export function EcranCours({ cours }: { cours: Cours }) {
  return (
    <>
      <a className="retour" href="#/lecons">← Toutes les leçons</a>
      <h1>{cours.titre}</h1>
      <ContenuCours cours={cours} />
    </>
  );
}
