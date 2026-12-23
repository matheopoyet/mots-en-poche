import type { Domaine, Exercice, Mot, Niveau } from '../../db/types';
import { COURS } from './cours';
import { MOTS, THEMES } from './mots';
import { AJOUTS, PRATIQUE } from './pratique';
import { CONJUGAISON, GRAMMAIRE } from './questions';

type Manuel = [coursId: string, phrase: string, reponse: string, autres: string[]];

// Deux questions de grammaire puis deux de conjugaison par niveau.
const REGLES: Manuel[][] = [
  [['articles', 'She eats ____ apple.', 'an', ['a', 'the']], ['articles', 'I have ____ brother.', 'a', ['an', 'some']],
   ['be-present', 'My mother ____ a nurse.', 'is', ['am', 'are']], ['be-present', 'We ____ friends.', 'are', ['is', 'am']]],
  [['quantite', 'We need ____ bread.', 'some', ['any', 'a']], ['quantite', 'There is not ____ milk.', 'any', ['some', 'a']],
   ['present-simple', 'He ____ meat every day.', 'eats', ['eat', 'eating']], ['present-simple', 'They ____ not drink milk.', 'do', ['does', 'are']]],
  [['lieu', 'The cat is ____ the roof.', 'on', ['in', 'next']], ['lieu', 'Dad is ____ the kitchen.', 'in', ['on', 'under']],
   ['present-continu', 'They ____ playing in the garden.', 'are', ['is', 'do']], ['present-continu', 'She is ____ the window.', 'opening', ['open', 'opens']]],
  [['comparatifs', 'A plane is ____ than a train.', 'faster', ['fast', 'more fast']], ['comparatifs', 'This flight is ____ expensive than that one.', 'more', ['most', 'much']],
   ['preterit', 'Yesterday I ____ a ticket.', 'bought', ['buy', 'buyed']], ['preterit', 'She did not ____ abroad last year.', 'go', ['went', 'gone']]],
  [['modaux', 'You ____ rest, you look tired.', 'should', ['must to', 'shoulds']], ['modaux', 'She can ____ three languages.', 'speak', ['speaks', 'to speak']],
   ['present-perfect', 'My workload ____ doubled.', 'has', ['have', 'is']], ['present-perfect', 'We have ____ the meeting.', 'finished', ['finish', 'finishing']]],
  [['conditionnel', 'If it ____, we will stay at home.', 'rains', ['will rain', 'rained']], ['conditionnel', 'I ____ call you if I am late.', 'will', ['would', 'am']],
   ['futur', 'I think she ____ accept.', 'will', ['wills', 'is']], ['futur', 'It will not ____ long.', 'take', ['takes', 'taking']]],
];

// Plus le niveau monte, moins il y a de reconnaissance et plus il faut écrire et écouter.
const PLANS = [
  { qcm: [0, 1, 2], paires: [3, 4, 5, 6], trous: [7, 4], traductions: [], ecoutes: [] },
  { qcm: [0, 1], paires: [2, 3, 4, 5], trous: [6, 7], traductions: [0, 3], ecoutes: [] },
  { qcm: [0], paires: [], trous: [1, 2], traductions: [3, 4, 5], ecoutes: [6, 7] },
];

const REGLAGES = [
  { nbVies: 5, dureeChrono: 30, scoreMinimum: 60 },
  { nbVies: 5, dureeChrono: 30, scoreMinimum: 60 },
  { nbVies: 4, dureeChrono: 25, scoreMinimum: 70 },
  { nbVies: 4, dureeChrono: 25, scoreMinimum: 70 },
  { nbVies: 3, dureeChrono: 20, scoreMinimum: 80 },
  { nbVies: 3, dureeChrono: 20, scoreMinimum: 80 },
];

function exercicesDeVocabulaire(mots: Mot[], rang: number, numero: number): Exercice[] {
  const plan = PLANS[rang]!;
  const commun = (suffixe: string, consigne: string, cibles: Mot[]) => ({
    id: `n${numero}-${suffixe}`,
    consigne,
    domaine: 'VOCABULAIRE' as Domaine,
    xpRecompense: 10 + rang * 5,
    motIds: cibles.map((m) => m.id),
  });
  const mot = (i: number) => mots[i]!;

  const liste: Exercice[] = plan.qcm.map((i) => ({
    ...commun(`qcm${i}`, `Que veut dire « ${mot(i).anglais} » ?`, [mot(i)]),
    type: 'QCM',
    bonneReponse: mot(i).francais,
    choix: [0, 1, 2, 3].map((d) => mot((i + d) % mots.length).francais),
  }));
  if (plan.paires.length) {
    const cibles = plan.paires.map(mot);
    liste.push({
      ...commun('paires', 'Associe chaque mot à sa traduction.', cibles),
      type: 'AssociationPaires',
      paires: cibles.map((m) => [m.anglais, m.francais]),
    });
  }
  for (const i of plan.trous) {
    liste.push({
      ...commun(`trou${i}`, `Complète avec le mot anglais : « ${mot(i).francais} ».`, [mot(i)]),
      type: 'PhraseATrous',
      phrase: mot(i).exemple.replace(new RegExp(`\\b${mot(i).anglais}\\b`, 'i'), '____'),
      motAttendu: mot(i).anglais,
    });
  }
  for (const i of plan.traductions) {
    liste.push({
      ...commun(`trad${i}`, 'Écris ce mot en anglais.', [mot(i)]),
      type: 'Traduction',
      texteSource: mot(i).francais,
      reponsesAcceptees: [mot(i).anglais, ...(mot(i).autres ?? [])].flatMap((r) => [r, `to ${r}`]),
    });
  }
  for (const i of plan.ecoutes) {
    liste.push({
      ...commun(`ecoute${i}`, 'Écoute puis écris la phrase en anglais.', [mot(i)]),
      type: 'ComprehensionOrale',
      transcription: mot(i).exemple,
    });
  }
  return liste;
}

const PAR_NIVEAU = 8;

/** Découpe un thème en groupes de 8 ; le dernier se complète avec les premiers mots du thème, à revoir. */
function groupes(mots: Mot[]): Mot[][] {
  return Array.from({ length: Math.ceil(mots.length / PAR_NIVEAU) }, (_, g) =>
    Array.from({ length: PAR_NIVEAU }, (_, i) => mots[(g * PAR_NIVEAU + i) % mots.length]!),
  );
}

/** Les niveaux 1 à 6 gardent leurs questions ; les suivants tournent dans la banque. */
function regles(index: number): Manuel[] {
  if (index < REGLES.length) return REGLES[index]!;
  const debut = (index - REGLES.length) * 2;
  return [GRAMMAIRE, CONJUGAISON].flatMap((banque) =>
    [0, 1].map((d): Manuel => {
      const q = banque[(debut + d) % banque.length]!;
      return [q.coursId, q.phrase, q.reponse, q.autres];
    }),
  );
}

/** Questions des règles ajoutées depuis, placées après les autres : rien d'existant ne bouge. */
function ajouts(numero: number, xpRecompense: number): Exercice[] {
  return AJOUTS.filter(([n]) => n === numero).flatMap(([, coursId]) => {
    const domaine: Domaine = COURS.find((c) => c.id === coursId)!.type === 'CoursGrammaire' ? 'GRAMMAIRE' : 'CONJUGAISON';
    return PRATIQUE.get(coursId)!.trous.slice(0, 2).map(({ phrase, reponse, autres }, i): Exercice => ({
      id: `n${numero}-${coursId}${i}`,
      consigne: phrase,
      domaine,
      xpRecompense,
      motIds: [],
      coursId,
      ajout: true,
      type: 'QCM',
      bonneReponse: reponse,
      choix: [...autres.slice(0, (numero + i) % 3), reponse, ...autres.slice((numero + i) % 3)],
    }));
  });
}

const DECOUPAGE = THEMES.flatMap((theme) =>
  groupes(MOTS.filter((m) => m.themeId === theme.id)).map((mots) => ({ theme, mots })),
);

export const NIVEAUX: Niveau[] = DECOUPAGE.map(({ theme, mots }, index) => {
  const numero = index + 1;
  // La difficulté monte jusqu'au niveau 5, puis reste au maximum.
  const rang = Math.min(Math.floor(index / 2), PLANS.length - 1);
  const vocabulaire = exercicesDeVocabulaire(mots, rang, numero);
  const questions: Exercice[] = regles(index).map(([coursId, phrase, reponse, autres], i) => ({
    id: `n${numero}-regle${i}`,
    consigne: phrase,
    domaine: i < 2 ? 'GRAMMAIRE' : 'CONJUGAISON',
    xpRecompense: 15 + rang * 5,
    motIds: [],
    coursId,
    type: 'QCM',
    bonneReponse: reponse,
    // La place de la bonne réponse change d'une question à l'autre.
    choix: [...autres.slice(0, (numero + i) % 3), reponse, ...autres.slice((numero + i) % 3)],
  }));
  const { nbVies, dureeChrono, scoreMinimum } = REGLAGES[Math.min(index, REGLAGES.length - 1)]!;
  return {
    numero,
    difficulte: Math.min(numero, REGLAGES.length),
    nbVies,
    dureeChrono,
    themeId: theme.id,
    motIds: mots.map((m) => m.id),
    exercices: [...vocabulaire, ...questions, ...ajouts(numero, 15 + rang * 5)],
    defi: {
      exerciceIds: [vocabulaire.at(-1)!, vocabulaire.at(-2)!, vocabulaire[0]!, questions[1]!, questions[3]!].map((e) => e.id),
      scoreMinimum,
      dureeChrono: dureeChrono - 5,
    },
  };
});
