import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { Base } from '../../db/schema';
import { ajouterSecondes } from './temps';

describe('temps passé', () => {
  it('additionne les secondes d\'un même jour', async () => {
    const db = new Base('temps1');
    await ajouterSecondes(db, '2026-12-22', 15);
    await ajouterSecondes(db, '2026-12-22', 30);
    expect((await db.reglages.get('secondes:2026-12-22'))?.valeur).toBe('45');
  });
  it('garde chaque jour à part et ignore les valeurs vides', async () => {
    const db = new Base('temps2');
    await ajouterSecondes(db, '2026-12-22', 10);
    await ajouterSecondes(db, '2026-12-23', 20);
    await ajouterSecondes(db, '2026-12-23', 0);
    expect(await db.reglages.count()).toBe(2);
    expect((await db.reglages.get('secondes:2026-12-23'))?.valeur).toBe('20');
  });
  it('repart de zéro si la valeur gardée est abîmée', async () => {
    const db = new Base('temps3');
    await db.reglages.put({ cle: 'secondes:2026-12-22', valeur: 'oups', updatedAt: 0 });
    await ajouterSecondes(db, '2026-12-22', 5);
    expect((await db.reglages.get('secondes:2026-12-22'))?.valeur).toBe('5');
  });
});
