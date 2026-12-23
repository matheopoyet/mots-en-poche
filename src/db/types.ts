// Entités de docs/uml/DCM.puml. Le contenu (ci-dessous) est le même pour tous ; il est livré avec l'appli.

export type Domaine = 'VOCABULAIRE' | 'GRAMMAIRE' | 'CONJUGAISON';

export interface Theme {
  id: string;
  nom: string;
}

export interface Mot {
  id: string;
  themeId: string;
  anglais: string;
  francais: string;
  exemple: string;
  /** Autres réponses acceptées (orthographe, synonyme). */
  autres?: string[];
}

interface ExerciceCommun {
  id: string;
  consigne: string;
  domaine: Domaine;
  xpRecompense: number;
  motIds: string[];
  coursId?: string;
  /** Question ajoutée après la première version : signalée sur les niveaux déjà réussis. */
  ajout?: true;
}

export type Exercice = ExerciceCommun &
  (
    | { type: 'QCM'; choix: string[]; bonneReponse: string }
    | { type: 'AssociationPaires'; paires: [anglais: string, francais: string][] }
    | { type: 'PhraseATrous'; phrase: string; motAttendu: string }
    | { type: 'Traduction'; texteSource: string; reponsesAcceptees: string[] }
    | { type: 'ComprehensionOrale'; transcription: string }
  );

export interface Defi {
  exerciceIds: string[];
  scoreMinimum: number;
  dureeChrono: number;
}

export interface Niveau {
  numero: number;
  difficulte: number;
  nbVies: number;
  dureeChrono: number;
  themeId: string;
  motIds: string[];
  exercices: Exercice[];
  defi: Defi;
}

export type Cours = { id: string; titre: string; contenu: string; exemples: string[] } & (
  | { type: 'CoursGrammaire'; regle: string }
  | { type: 'CoursConjugaison'; temps: string; tableau: [sujet: string, forme: string][] }
);

// Suivi de l'apprenant : seul ce qui ne se recalcule pas est enregistré.
// Étoiles, déblocages, XP total et série se déduisent des parties.

export interface Reponse {
  exerciceId: string;
  phase: 'exercices' | 'defi';
  valeur: string;
  correcte: boolean;
}

export interface Partie {
  id: string;
  updatedAt: number;
  niveau: number;
  finie: boolean;
  viesRestantes: number;
  defiLance: boolean;
  reponses: Reponse[];
  // Renseignés à la fin de la partie.
  jour?: string;
  reussie?: boolean;
  score?: number;
  xpGagnes?: number;
}

export interface Flashcard {
  id: string;
  updatedAt: number;
  motId: string;
  maitrise: 'NOUVEAU' | 'A_REVOIR' | 'EN_COURS' | 'MAITRISE';
  palier: number;
  nbReussites: number;
  nbEchecs: number;
  prochaineRevision: string;
}
