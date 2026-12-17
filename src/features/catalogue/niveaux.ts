import type { Domaine, Exercice, Mot, Niveau } from '../../db/types';
import { MOTS, THEMES } from './mots';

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
      reponsesAcceptees: [mot(i).anglais],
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

export const NIVEAUX: Niveau[] = THEMES.map((theme, index) => {
  const numero = index + 1;
  const rang = Math.floor(index / 2);
  const mots = MOTS.filter((m) => m.themeId === theme.id);
  const vocabulaire = exercicesDeVocabulaire(mots, rang, numero);
  const regles: Exercice[] = REGLES[index]!.map(([coursId, phrase, reponse, autres], i) => ({
    id: `n${numero}-regle${i}`,
    consigne: phrase,
    domaine: i < 2 ? 'GRAMMAIRE' : 'CONJUGAISON',
    xpRecompense: 15 + rang * 5,
    motIds: [],
    coursId,
    type: 'QCM',
    bonneReponse: reponse,
    choix: [reponse, ...autres],
  }));
  const { nbVies, dureeChrono, scoreMinimum } = REGLAGES[index]!;
  return {
    numero,
    difficulte: numero,
    nbVies,
    dureeChrono,
    themeId: theme.id,
    motIds: mots.map((m) => m.id),
    exercices: [...vocabulaire, ...regles],
    defi: {
      exerciceIds: [vocabulaire.at(-1)!, vocabulaire.at(-2)!, vocabulaire[0]!, regles[1]!, regles[3]!].map((e) => e.id),
      scoreMinimum,
      dureeChrono: dureeChrono - 5,
    },
  };
});
