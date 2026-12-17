import { describe, expect, it } from 'vitest';
import { lireRoute } from './route';

describe('routage par hash', () => {
  it('lit le nom et le paramètre', () => {
    expect(lireRoute('#/niveaux/3')).toEqual({ nom: 'niveaux', parametre: '3' });
    expect(lireRoute('#/profil')).toEqual({ nom: 'profil' });
  });
  it('renvoie aux niveaux si le hash est vide ou inconnu', () => {
    expect(lireRoute('')).toEqual({ nom: 'niveaux' });
    expect(lireRoute('#/inconnu/2')).toEqual({ nom: 'niveaux' });
  });
});
