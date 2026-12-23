// Bruitages et vibration. Les réglages sont propres à l'appareil (localStorage), hors sauvegarde.
// Sons de Kenney (CC0), dans public/sons/.

export type Son = 'juste' | 'faux' | 'reussi' | 'perdu' | 'recompense';

/** Vibration en millisecondes : seulement pour les réponses, pour les suivre sans le son. */
const VIBRATIONS: Partial<Record<Son, number | number[]>> = { juste: 30, faux: [60, 60, 60] };

export const sonsActifs = () => localStorage.getItem('sons') !== 'non';
export const vibrationActive = () => localStorage.getItem('vibration') !== 'non';
export const memoriserSons = (valeur: 'oui' | 'non') => localStorage.setItem('sons', valeur);
export const memoriserVibration = (valeur: 'oui' | 'non') => localStorage.setItem('vibration', valeur);

const charges = new Map<Son, HTMLAudioElement>();

export function jouer(son: Son): void {
  const vibration = VIBRATIONS[son];
  if (vibration && vibrationActive()) navigator.vibrate?.(vibration);
  if (!sonsActifs()) return;
  let audio = charges.get(son);
  if (!audio) {
    audio = new Audio(new URL(`sons/${son}.mp3`, document.baseURI).href);
    charges.set(son, audio);
  }
  audio.currentTime = 0;
  // Un son refusé par le navigateur ne doit rien casser.
  void audio.play()?.catch(() => undefined);
}
