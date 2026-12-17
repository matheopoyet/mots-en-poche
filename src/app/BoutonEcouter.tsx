import { useSyncExternalStore } from 'react';
import { lire, suivreVoix, voixAnglaise } from './voix';

export const useVoixAnglaise = () => useSyncExternalStore(suivreVoix, () => voixAnglaise()?.name);

/** N'apparaît que si le téléphone a une voix anglaise. */
export function BoutonEcouter({ texte, libelle }: { texte: string; libelle: string }) {
  if (!useVoixAnglaise()) return null;
  return <button type="button" onClick={() => lire(texte)}>🔊 {libelle}</button>;
}
