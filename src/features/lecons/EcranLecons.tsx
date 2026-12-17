import { COURS } from '../catalogue/cours';

const SECTIONS = [
  { type: 'CoursGrammaire', titre: 'Grammaire' },
  { type: 'CoursConjugaison', titre: 'Conjugaison' },
] as const;

export function EcranLecons() {
  return (
    <>
      <h1>Leçons</h1>
      <a className="bouton principal" href="#/lecons/revision">Réviser les flashcards</a>
      {SECTIONS.map((s) => (
        <section key={s.type}>
          <h2>{s.titre}</h2>
          <ul className="liste">
            {COURS.filter((c) => c.type === s.type).map((c) => (
              <li key={c.id}>
                <a className="carte" href={`#/lecons/${c.id}`}>{c.titre}</a>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </>
  );
}
