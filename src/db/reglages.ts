import type { Base } from './schema';

export async function lireReglage(db: Base, cle: string): Promise<string | undefined> {
  return (await db.reglages.get(cle))?.valeur;
}

export async function ecrireReglage(db: Base, cle: string, valeur: string): Promise<void> {
  await db.reglages.put({ cle, valeur, updatedAt: Date.now() });
}
