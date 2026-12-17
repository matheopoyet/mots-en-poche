import { describe, expect, it } from 'vitest';
import { lireChoix, themeEffectif } from './theme';

describe('thème', () => {
  it('suit le système par défaut', () => {
    expect(themeEffectif('systeme', true)).toBe('sombre');
    expect(themeEffectif('systeme', false)).toBe('clair');
  });
  it('respecte le choix explicite', () => {
    expect(themeEffectif('clair', true)).toBe('clair');
    expect(themeEffectif('sombre', false)).toBe('sombre');
  });
  it('ignore une valeur inconnue', () => {
    expect(lireChoix('rose')).toBe('systeme');
    expect(lireChoix(null)).toBe('systeme');
  });
});
