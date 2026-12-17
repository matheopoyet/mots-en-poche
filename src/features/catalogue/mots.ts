import type { Mot, Theme } from '../../db/types';

// Une ligne par mot : anglais | français | phrase d'exemple contenant le mot tel quel.
const LISTES: [id: string, nom: string, mots: string][] = [
  ['famille', 'La famille', `
mother|mère|My mother is a nurse.
father|père|His father cooks very well.
sister|sœur|I have one sister.
brother|frère|Her brother plays football.
child|enfant|The child is sleeping.
husband|mari|Her husband works at night.
wife|femme (épouse)|His wife speaks three languages.
friend|ami|Tom is my best friend.`],
  ['nourriture', 'La nourriture', `
bread|pain|We need some bread.
milk|lait|The milk is in the fridge.
apple|pomme|She eats an apple every day.
cheese|fromage|French cheese is famous.
meat|viande|He does not eat meat.
vegetable|légume|A carrot is a vegetable.
breakfast|petit-déjeuner|Breakfast is at eight.
water|eau|Can I have some water?`],
  ['maison', 'La maison', `
kitchen|cuisine|Dad is in the kitchen.
bedroom|chambre|My bedroom is small.
window|fenêtre|Please open the window.
stairs|escalier|The stairs are very old.
roof|toit|There is a cat on the roof.
garden|jardin|They are playing in the garden.
chair|chaise|Take a chair and sit down.
key|clé|I cannot find my key.`],
  ['voyages', 'Les voyages', `
journey|trajet|The journey takes two hours.
ticket|billet|I bought a return ticket.
luggage|bagages|Your luggage is too heavy.
platform|quai|The train leaves from platform four.
flight|vol|Our flight was cancelled.
abroad|à l'étranger|She wants to study abroad.
delay|retard|There is a long delay.
booking|réservation|I have a booking for tonight.`],
  ['travail', 'Le travail', `
meeting|réunion|The meeting starts at ten.
deadline|date limite|We must meet the deadline.
salary|salaire|He asked for a higher salary.
colleague|collègue|My colleague is on holiday.
hire|embaucher|They want to hire two engineers.
resign|démissionner|She decided to resign last week.
skill|compétence|Cooking is a useful skill.
workload|charge de travail|My workload has doubled.`],
  ['idees', 'Émotions et idées', `
relieved|soulagé|I was relieved to hear the news.
overwhelmed|débordé|He felt overwhelmed by the noise.
reluctant|réticent|She was reluctant to answer.
achievement|réussite|Winning the prize was a great achievement.
belief|croyance|It is a common belief.
purpose|but|What is the purpose of this tool?
struggle|avoir du mal|Many students struggle with grammar.
thoughtful|attentionné|It was very thoughtful of you.`],
];

export const THEMES: Theme[] = LISTES.map(([id, nom]) => ({ id, nom }));

export const MOTS: Mot[] = LISTES.flatMap(([themeId, , texte]) =>
  texte
    .trim()
    .split('\n')
    .map((ligne) => {
      const [anglais, francais, exemple] = ligne.split('|') as [string, string, string];
      return { id: `${themeId}-${anglais}`, themeId, anglais, francais, exemple };
    }),
);
