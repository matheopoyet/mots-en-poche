import type { Cours } from '../../db/types';

const conj = (id: string, temps: string, contenu: string, tableau: [string, string][], exemples: string[]): Cours => ({
  type: 'CoursConjugaison', id, titre: temps, temps, contenu, tableau, exemples,
});
const gram = (id: string, titre: string, regle: string, contenu: string, exemples: string[]): Cours => ({
  type: 'CoursGrammaire', id, titre, regle, contenu, exemples,
});

export const COURS: Cours[] = [
  gram('articles', 'Les articles a, an, the', 'a devant un son de consonne, an devant un son de voyelle, the pour une chose précise.',
    "On emploie a ou an quand on parle d'une chose parmi d'autres, et the quand on sait de laquelle il s'agit.",
    ['I have a dog.', 'She eats an apple.', 'The dog is black.']),
  gram('quantite', 'Some et any', 'some dans les phrases affirmatives, any dans les négations et les questions.',
    'Les deux désignent une quantité non précisée. Dans une offre ou une demande polie, on garde some.',
    ['We need some bread.', 'There is not any milk.', 'Would you like some tea?']),
  gram('lieu', 'Les prépositions de lieu', 'in = dans, on = sur, under = sous, next to = à côté de.',
    'La préposition se place avant le nom du lieu.',
    ['The key is on the table.', 'The cat is under the chair.', 'He is in the kitchen.']),
  gram('comparatifs', 'Les comparatifs', 'Adjectif court + -er + than ; adjectif long : more + adjectif + than.',
    'Good et bad sont irréguliers : better, worse.',
    ['A plane is faster than a train.', 'This hotel is more expensive than that one.']),
  gram('modaux', 'Must, should, can', 'Un modal est suivi du verbe sans to, et ne prend jamais de -s.',
    'Must exprime une obligation, should un conseil, can une capacité ou une permission.',
    ['You must meet the deadline.', 'You should rest.', 'She can speak Spanish.']),
  gram('conditionnel', 'Le premier conditionnel', 'If + présent, will + verbe.',
    "Il sert à parler d'une condition réaliste dans l'avenir. Pas de will juste après if.",
    ['If it rains, we will stay at home.', 'I will call you if I am late.']),
  conj('be-present', 'Be au présent', 'Be est le verbe être. Il a trois formes au présent.',
    [['I', 'am'], ['you', 'are'], ['he, she, it', 'is'], ['we, they', 'are']], ['I am happy.', 'She is a nurse.']),
  conj('present-simple', 'Présent simple', "Pour les habitudes et les vérités générales. À la 3e personne du singulier, le verbe prend un -s.",
    [['I, you, we, they', 'eat'], ['he, she, it', 'eats'], ['négation', 'do not / does not + eat']], ['He eats meat.', 'We do not eat meat.']),
  conj('present-continu', 'Présent continu', "Pour une action en train de se passer : be + verbe en -ing.",
    [['I', 'am playing'], ['you, we, they', 'are playing'], ['he, she, it', 'is playing']], ['They are playing in the garden.']),
  conj('preterit', 'Prétérit simple', 'Pour une action terminée dans le passé. Les verbes réguliers prennent -ed.',
    [['verbe régulier', 'work → worked'], ['go', 'went'], ['buy', 'bought'], ['négation', 'did not + verbe']], ['I bought a ticket yesterday.']),
  conj('present-perfect', 'Present perfect', "Pour un lien entre passé et présent : have ou has + participe passé.",
    [['I, you, we, they', 'have finished'], ['he, she, it', 'has finished']], ['My workload has doubled.', 'I have never been abroad.']),
  conj('futur', 'Futur avec will', 'Pour une décision prise sur le moment ou une prévision : will + verbe.',
    [['toutes les personnes', 'will go'], ['négation', "will not (won't) go"]], ['I will help you.', 'It will not take long.']),
];
