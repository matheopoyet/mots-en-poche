import { useSyncExternalStore } from 'react';
import { lecturePossible, lire, suivreLecture } from './voix';

export const useVoixAnglaise = () => useSyncExternalStore(suivreLecture, lecturePossible);

/** N'apparaît que si l'appli peut lire de l'anglais (fichiers son ou voix du téléphone). */
export function BoutonEcouter({ texte, libelle }: { texte: string; libelle: string }) {
  if (!useVoixAnglaise()) return null;
  return <button type="button" onClick={() => lire(texte)}>🔊 {libelle}</button>;
}
