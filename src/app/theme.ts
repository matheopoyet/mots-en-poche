import { lireChoix, themeEffectif, type ChoixTheme } from '../lib/theme';

const media = () => matchMedia('(prefers-color-scheme: dark)');

export function choixEnregistre(): ChoixTheme {
  return lireChoix(localStorage.getItem('theme'));
}

export function appliquerTheme(choix: ChoixTheme = choixEnregistre()): void {
  document.documentElement.dataset.theme = themeEffectif(choix, media().matches);
}

/** Recopie dans localStorage pour le script de démarrage d'index.html. */
export function memoriserTheme(choix: ChoixTheme): void {
  localStorage.setItem('theme', choix);
  appliquerTheme(choix);
}

export function suivreSysteme(): void {
  media().addEventListener('change', () => appliquerTheme());
}
