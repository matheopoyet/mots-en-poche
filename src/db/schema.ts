import Dexie, { type EntityTable } from 'dexie';
import type { Flashcard, Partie } from './types';

export interface Reglage {
  cle: string;
  valeur: string;
  updatedAt: number;
}

export class Base extends Dexie {
  reglages!: EntityTable<Reglage, 'cle'>;
  parties!: EntityTable<Partie, 'id'>;
  flashcards!: EntityTable<Flashcard, 'id'>;

  constructor(nom = 'mots-en-poche') {
    super(nom);
    this.version(1).stores({ reglages: 'cle' });
    this.version(2).stores({ parties: 'id, niveau', flashcards: 'id, &motId' });
  }
}

export const base = new Base();
