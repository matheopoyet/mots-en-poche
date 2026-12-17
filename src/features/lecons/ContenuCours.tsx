import type { Cours } from '../../db/types';

export function ContenuCours({ cours, sansExemples = false }: { cours: Cours; sansExemples?: boolean }) {
  return (
    <>
      <p>{cours.contenu}</p>
      {cours.type === 'CoursGrammaire' ? (
        <p className="carte"><strong>Règle :</strong> {cours.regle}</p>
      ) : (
        <table className="carte">
          <caption>{cours.temps}</caption>
          <thead>
            <tr><th scope="col">Sujet ou cas</th><th scope="col">Forme</th></tr>
          </thead>
          <tbody>
            {cours.tableau.map(([sujet, forme]) => (
              <tr key={sujet}><th scope="row">{sujet}</th><td>{forme}</td></tr>
            ))}
          </tbody>
        </table>
      )}
      {!sansExemples && (
        <>
          <p><strong>Exemples</strong></p>
          <ul lang="en">
            {cours.exemples.map((e) => <li key={e}>{e}</li>)}
          </ul>
        </>
      )}
    </>
  );
}
