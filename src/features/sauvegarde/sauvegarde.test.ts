import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { ecrireReglage } from '../../db/reglages';
import { Base } from '../../db/schema';
import { NIVEAUX } from '../catalogue/niveaux';
import { demarrerPartie } from '../niveaux/actions';
import { analyser, effacerTout, exporter, rappelNecessaire, restaurer, tester, versCsv } from './sauvegarde';

async function remplie(nom: string) {
  const db = new Base(nom);
  await demarrerPartie(db, NIVEAUX, NIVEAUX[0]!, new Date(2026, 11, 17));
  await ecrireReglage(db, 'theme', 'sombre');
  await ecrireReglage(db, 'dernierExport', '123');
  return db;
}
const contenu = async (db: Base) => [await db.parties.toArray(), await db.flashcards.toArray()];

describe('sauvegarde', () => {
  it('fait l’aller-retour : export, effacement, restauration', async () => {
    const db = await remplie('aller-retour');
    const avant = await contenu(db);
    const texte = JSON.stringify(await exporter(db));
    expect(await tester(db)).toBe(true);
    await effacerTout(db);
    expect(await contenu(db)).toEqual([[], []]);
    await restaurer(db, analyser(texte).sauvegarde);
    expect(await contenu(db)).toEqual(avant);
    expect((await db.reglages.toArray()).map((r) => r.cle)).toEqual(['theme']);
  });

  it('ne change rien si l’import échoue en cours de route', async () => {
    const db = await remplie('echec');
    const avant = await contenu(db);
    const copie = await exporter(db);
    copie.data.flashcards.push(copie.data.flashcards[0]!);
    await expect(restaurer(db, copie)).rejects.toThrow();
    expect(await contenu(db)).toEqual(avant);
  });

  it('refuse un fichier étranger et écarte les lignes orphelines', async () => {
    expect(() => analyser('pas du json')).toThrow('JSON');
    expect(() => analyser('{"app":"autre"}')).toThrow('pas une sauvegarde');
    expect(() => analyser('{"app":"mots-en-poche","format":2}')).toThrow('inconnu');
    const copie = await exporter(await remplie('orphelines'));
    copie.data.flashcards[0]!.motId = 'disparu';
    expect(analyser(JSON.stringify(copie)).ignorees).toBe(1);
  });

  it('écrit un CSV avec BOM et points-virgules', async () => {
    const db = await remplie('csv');
    const csv = versCsv(await db.flashcards.toArray());
    expect(csv.startsWith('﻿"Thème";"Anglais"')).toBe(true);
    expect(csv.trim().split('\r\n')).toHaveLength(9);
  });

  it('rappelle après 7 jours sans export', () => {
    const jour = 86_400_000;
    expect(rappelNecessaire(0, undefined, 0)).toBe(false);
    expect(rappelNecessaire(1, undefined, 0)).toBe(true);
    expect(rappelNecessaire(1, '0', 7 * jour)).toBe(false);
    expect(rappelNecessaire(1, '0', 8 * jour)).toBe(true);
  });
});
