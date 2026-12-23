import { COURS } from '../catalogue/cours';
import { ReglesConseillees } from './ReglesConseillees';
import { PREMIER_NIVEAU, useRegles } from './useRegles';

const SECTIONS = [
  { type: 'CoursGrammaire', titre: 'Grammaire' },
  { type: 'CoursConjugaison', titre: 'Conjugaison' },
] as const;

export function EcranLecons() {
  const regles = useRegles();
  return (
    <>
      <h1>Leçons</h1>
      <a className="bouton principal" href="#/lecons/revision">Réviser mes mots</a>
      <ReglesConseillees regles={regles} />
      {SECTIONS.map((s) => (
        <section key={s.type}>
          <h2>{s.titre}</h2>
          <ul className="liste">
            {COURS.filter((c) => c.type === s.type)
              .sort((a, b) => PREMIER_NIVEAU.get(a.id)! - PREMIER_NIVEAU.get(b.id)!)
              .map((c) => (
                <li key={c.id}>
                  <a className="carte" href={`#/lecons/${c.id}`}>
                    {c.titre}
                    <span className="discret">
                      Niveau {PREMIER_NIVEAU.get(c.id)}
                      {regles?.nouvelles.has(c.id) && !regles.suivis.has(c.id) ? ' · Nouveau' : ''}
                    </span>
                  </a>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </>
  );
}
