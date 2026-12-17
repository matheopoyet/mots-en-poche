import { useLiveQuery } from 'dexie-react-hooks';
import { BoutonEcouter } from '../../app/BoutonEcouter';
import { base } from '../../db/schema';
import type { Mot } from '../../db/types';
import { LIBELLES } from './historique';

export function EcranDetailMot({ mot }: { mot: Mot }) {
  const carte = useLiveQuery(async () => (await base.flashcards.where('motId').equals(mot.id).first()) ?? null, [mot.id]);
  const date = (jour: string) => jour.split('-').reverse().join('/');

  return (
    <div className="liste">
      <a className="retour" href="#/historique">← Historique</a>
      <h1 lang="en">{mot.anglais}</h1>
      <p className="carte phrase">{mot.francais}</p>
      <p lang="en">{mot.exemple}</p>
      <BoutonEcouter texte={mot.anglais} libelle="Écouter le mot" />
      {carte === null && <p className="discret">Tu n'as pas encore rencontré ce mot.</p>}
      {carte && (
        <dl className="carte">
          <dt>Maîtrise</dt><dd>{LIBELLES[carte.maitrise]}</dd>
          <dt>Réussites</dt><dd>{carte.nbReussites}</dd>
          <dt>Échecs</dt><dd>{carte.nbEchecs}</dd>
          <dt>Prochaine révision</dt><dd>{date(carte.prochaineRevision)}</dd>
        </dl>
      )}
    </div>
  );
}
