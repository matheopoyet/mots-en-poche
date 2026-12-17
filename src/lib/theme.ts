export type ChoixTheme = 'systeme' | 'clair' | 'sombre';
export type Theme = 'clair' | 'sombre';

export function lireChoix(valeur: unknown): ChoixTheme {
  return valeur === 'clair' || valeur === 'sombre' ? valeur : 'systeme';
}

export function themeEffectif(choix: ChoixTheme, systemeSombre: boolean): Theme {
  if (choix === 'systeme') return systemeSombre ? 'sombre' : 'clair';
  return choix;
}
