import { describe, expect, it } from 'vitest';
import { classerVoix, scoreVoix } from './voix';

const voix = (name: string, lang: string, localService = true) => ({ name, lang, localService, voiceURI: name });

describe('classerVoix', () => {
  it("ne garde que l'anglais", () => {
    const noms = classerVoix([voix('Amélie', 'fr-FR'), voix('Sam', 'en-US')]).map((v) => v.name);
    expect(noms).toEqual(['Sam']);
  });

  it('met en premier une voix naturelle, puis une voix installée, puis US ou UK', () => {
    const noms = classerVoix([
      voix('En ligne', 'en-US', false),
      voix('Locale australienne', 'en-AU'),
      voix('Locale US', 'en-US'),
      voix('Natural UK', 'en-GB', false),
    ]).map((v) => v.name);
    expect(noms).toEqual(['Natural UK', 'Locale US', 'Locale australienne', 'En ligne']);
  });

  it("garde l'ordre du téléphone à score égal", () => {
    const noms = classerVoix([voix('B', 'en-US'), voix('A', 'en-US')]).map((v) => v.name);
    expect(noms).toEqual(['B', 'A']);
  });

  it('reconnaît les langues écrites avec un tiret bas', () => {
    expect(scoreVoix(voix('X', 'en_GB'))).toBe(3);
  });
});
