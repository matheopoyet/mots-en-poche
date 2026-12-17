import type { Base, Reglage } from '../../db/schema';
import type { Flashcard, Partie } from '../../db/types';
import { MOTS, THEMES } from '../catalogue/mots';
import { NIVEAUX } from '../catalogue/niveaux';
import { LIBELLES } from '../historique/historique';

const APP = 'mots-en-poche';
/** Réglages propres à l'appareil, absents de la sauvegarde. */
const LOCAUX = new Set(['dernierExport']);

export interface Sauvegarde {
  app: typeof APP;
  format: 1;
  exportedAt: string;
  data: { parties: Partie[]; flashcards: Flashcard[]; reglages: Reglage[] };
}

export async function exporter(db: Base): Promise<Sauvegarde> {
  const data = await db.transaction('r', db.parties, db.flashcards, db.reglages, async () => ({
    parties: await db.parties.toArray(),
    flashcards: await db.flashcards.toArray(),
    reglages: (await db.reglages.toArray()).filter((r) => !LOCAUX.has(r.cle)),
  }));
  return { app: APP, format: 1, exportedAt: new Date().toISOString(), data };
}

type Forme = Record<string, 'string' | 'number' | 'boolean' | 'object'>;
const FORMES: Record<keyof Sauvegarde['data'], Forme> = {
  parties: { id: 'string', updatedAt: 'number', niveau: 'number', finie: 'boolean', viesRestantes: 'number', defiLance: 'boolean', reponses: 'object' },
  flashcards: { id: 'string', updatedAt: 'number', motId: 'string', maitrise: 'string', palier: 'number', nbReussites: 'number', nbEchecs: 'number', prochaineRevision: 'string' },
  reglages: { cle: 'string', valeur: 'string', updatedAt: 'number' },
};

/** Vérifie tout avant d'écrire. Les lignes qui visent un contenu disparu sont écartées et comptées. */
export function analyser(texte: string): { sauvegarde: Sauvegarde; ignorees: number } {
  let lu: Sauvegarde;
  try {
    lu = JSON.parse(texte) as Sauvegarde;
  } catch {
    throw new Error("Ce fichier n'est pas un JSON lisible.");
  }
  if (lu?.app !== APP) throw new Error("Ce fichier n'est pas une sauvegarde de Mots en poche.");
  if (lu.format !== 1) throw new Error("Format de sauvegarde inconnu : mets l'application à jour.");
  for (const [table, forme] of Object.entries(FORMES)) {
    const lignes: unknown = lu.data?.[table as keyof Sauvegarde['data']];
    const valide =
      Array.isArray(lignes) &&
      lignes.every((l) => l && Object.entries(forme).every(([champ, type]) => typeof l[champ] === type));
    if (!valide) throw new Error(`Sauvegarde abîmée : table « ${table} » illisible.`);
  }
  if (!lu.data.parties.every((p) => Array.isArray(p.reponses))) throw new Error('Sauvegarde abîmée : réponses illisibles.');

  const mots = new Set(MOTS.map((m) => m.id));
  const niveaux = new Set(NIVEAUX.map((n) => n.numero));
  const parties = lu.data.parties.filter((p) => niveaux.has(p.niveau));
  const flashcards = lu.data.flashcards.filter((f) => mots.has(f.motId) && Object.hasOwn(LIBELLES, f.maitrise));
  const ignorees = lu.data.parties.length - parties.length + lu.data.flashcards.length - flashcards.length;
  return { sauvegarde: { ...lu, data: { parties, flashcards, reglages: lu.data.reglages } }, ignorees };
}

/** Remplacement complet dans une seule transaction : tout réussit ou rien ne change. */
export async function restaurer(db: Base, { data }: Sauvegarde): Promise<void> {
  await db.transaction('rw', db.parties, db.flashcards, db.reglages, async () => {
    await Promise.all([db.parties.clear(), db.flashcards.clear(), db.reglages.clear()]);
    await db.parties.bulkAdd(data.parties);
    await db.flashcards.bulkAdd(data.flashcards);
    await db.reglages.bulkPut(data.reglages);
  });
}

export async function effacerTout(db: Base): Promise<void> {
  await db.transaction('rw', db.parties, db.flashcards, db.reglages, async () => {
    await Promise.all([db.parties.clear(), db.flashcards.clear(), db.reglages.clear()]);
  });
}

/** CSV pour tableur français : « ; », UTF-8 avec BOM. */
export function versCsv(cartes: Flashcard[]): string {
  const champ = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lignes = cartes.flatMap((c) => {
    const mot = MOTS.find((m) => m.id === c.motId);
    if (!mot) return [];
    const theme = THEMES.find((t) => t.id === mot.themeId)!.nom;
    return [[theme, mot.anglais, mot.francais, LIBELLES[c.maitrise], c.nbReussites, c.nbEchecs, c.prochaineRevision].map(champ).join(';')];
  });
  const entete = ['Thème', 'Anglais', 'Français', 'Maîtrise', 'Réussites', 'Échecs', 'Prochaine révision'].map(champ).join(';');
  return '﻿' + [entete, ...lignes].join('\r\n') + '\r\n';
}

/** Exporte, relit, compare : sans toucher à la base. */
export async function tester(db: Base): Promise<boolean> {
  const sauvegarde = await exporter(db);
  const relue = analyser(JSON.stringify(sauvegarde));
  return relue.ignorees === 0 && JSON.stringify(relue.sauvegarde.data) === JSON.stringify(sauvegarde.data);
}

/** Rappel s'il y a quelque chose à perdre et pas d'export depuis 7 jours. */
export function rappelNecessaire(nbParties: number, dernierExport: string | undefined, maintenant: number): boolean {
  return nbParties > 0 && (!dernierExport || maintenant - Number(dernierExport) > 7 * 86_400_000);
}
