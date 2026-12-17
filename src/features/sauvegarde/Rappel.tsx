import { useLiveQuery } from 'dexie-react-hooks';
import { base } from '../../db/schema';
import { rappelNecessaire } from './sauvegarde';

export function Rappel() {
  const utile = useLiveQuery(async () =>
    rappelNecessaire(await base.parties.count(), (await base.reglages.get('dernierExport'))?.valeur, Date.now()),
  );
  if (!utile) return null;
  return (
    <p className="carte">
      Pense à sauvegarder ta progression : <a href="#/profil">aller au profil</a>.
    </p>
  );
}
