import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { ecrireReglage, lireReglage } from './reglages';
import { Base } from './schema';

describe('réglages', () => {
  it('renvoie undefined pour une clé absente', async () => {
    expect(await lireReglage(new Base('t1'), 'theme')).toBeUndefined();
  });
  it('garde la dernière valeur écrite', async () => {
    const db = new Base('t2');
    await ecrireReglage(db, 'theme', 'clair');
    await ecrireReglage(db, 'theme', 'sombre');
    expect(await lireReglage(db, 'theme')).toBe('sombre');
    expect(await db.reglages.count()).toBe(1);
  });
});
