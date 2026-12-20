// Lecture de l'anglais : fichiers son (voir audio.ts) ou voix anglaise du téléphone (Web Speech).
// Les voix du téléphone peuvent arriver après le chargement.
// Le choix de la voix et la vitesse sont propres à l'appareil : ils restent dans localStorage,
// hors de la sauvegarde (les noms de voix changent d'un téléphone à l'autre).
import { audioPret, jouerFichier, suivreAudio } from './audio';

export const VITESSES: [string, string][] = [['0.7', 'Lente'], ['0.85', 'Posée'], ['1', 'Normale']];
const VITESSE_PAR_DEFAUT = '0.85';

type Voix = Pick<SpeechSynthesisVoice, 'name' | 'lang' | 'localService' | 'voiceURI'>;

/** Plus le score est haut, plus la voix est agréable : naturelle, installée sur le téléphone, anglais US ou UK. */
export function scoreVoix(v: Voix): number {
  const langue = v.lang.replace('_', '-').toLowerCase();
  return (/natural|neural|enhanced|premium/i.test(v.name) ? 4 : 0) + (v.localService ? 2 : 0) + (langue === 'en-us' || langue === 'en-gb' ? 1 : 0);
}

/** Les voix anglaises, la meilleure d'abord (à score égal, l'ordre du téléphone est gardé). */
export function classerVoix<T extends Voix>(voix: T[]): T[] {
  return voix
    .filter((v) => v.lang.toLowerCase().startsWith('en'))
    .map((v, i) => ({ v, i }))
    .sort((a, b) => scoreVoix(b.v) - scoreVoix(a.v) || a.i - b.i)
    .map(({ v }) => v);
}

export const voixAnglaises = (): SpeechSynthesisVoice[] => classerVoix(globalThis.speechSynthesis?.getVoices() ?? []);

/** La voix choisie dans le profil, sinon la meilleure. */
export function voixAnglaise(): SpeechSynthesisVoice | undefined {
  const toutes = voixAnglaises();
  const choix = localStorage.getItem('voix');
  return toutes.find((v) => v.voiceURI === choix) ?? toutes[0];
}

export const vitesseChoisie = (): string => {
  const v = localStorage.getItem('vitesse');
  return VITESSES.some(([valeur]) => valeur === v) ? v! : VITESSE_PAR_DEFAUT;
};

export const memoriserVoix = (voiceURI: string): void => localStorage.setItem('voix', voiceURI);
export const memoriserVitesse = (vitesse: string): void => localStorage.setItem('vitesse', vitesse);

export function suivreVoix(prevenir: () => void): () => void {
  globalThis.speechSynthesis?.addEventListener('voiceschanged', prevenir);
  return () => globalThis.speechSynthesis?.removeEventListener('voiceschanged', prevenir);
}

function lireAvecTelephone(texte: string): void {
  const voix = voixAnglaise();
  if (!voix) return;
  const phrase = new SpeechSynthesisUtterance(texte);
  phrase.voice = voix;
  phrase.lang = voix.lang;
  phrase.rate = Number(vitesseChoisie());
  speechSynthesis.cancel();
  speechSynthesis.speak(phrase);
}

/** Lit le texte : fichier son de la voix choisie s'il existe, sinon voix du téléphone. */
export function lire(texte: string): void {
  if (jouerFichier(texte, Number(vitesseChoisie()), () => lireAvecTelephone(texte))) return;
  lireAvecTelephone(texte);
}

/** Vrai si l'appli peut lire de l'anglais : fichiers son chargés ou voix du téléphone. */
export const lecturePossible = (): boolean => audioPret() || !!voixAnglaise();

export function suivreLecture(prevenir: () => void): () => void {
  const a = suivreVoix(prevenir);
  const b = suivreAudio(prevenir);
  return () => {
    a();
    b();
  };
}
