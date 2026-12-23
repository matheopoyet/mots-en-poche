// Phrases d'entraînement, par cours.
// « ? » phrase à compléter : phrase|bonne réponse|autre|autre
// « = » phrase à reconstruire : français|anglais (un seul ordre possible)|mots leurres
// Un leurre ne doit jamais permettre d'écrire une autre bonne traduction.

const TEXTE = `
# pronoms
? I cannot find my keys. Have you seen ____?|them|they|their
? This is Paul. Do you know ____?|him|he|his
? We are lost. Can you help ____?|us|we|our
? She is very kind. I like ____.|her|she|hers
= Tu peux m'aider ?|Can you help me?|I my
= Je les connais bien.|I know them well.|they their
= Elle nous attend.|She is waiting for us.|we Her
# possessifs
? Tom is with ____ mother.|his|her|their
? My parents love ____ garden.|their|his|its
? This is ____ car.|Paul's|Paul|Pauls'
? We are in ____ kitchen.|our|us|we
= Sa mère à lui est infirmière.|His mother is a nurse.|He Her
= C'est la chambre de ma sœur.|This is my sister's bedroom.|me sister
= Nos amis sont dans leur jardin.|Our friends are in their garden.|there Us
# pluriel
? There are two ____ in the room.|children|childs|childrens
? I need three ____.|boxes|boxs|box
? She visited many ____.|cities|citys|city
? The two ____ work here.|women|womans|womens
= Les enfants sont dans le jardin.|The children are in the garden.|childs is
= J'ai deux frères.|I have two brothers.|brother has
= Les femmes sont médecins.|The women are doctors.|woman doctor
# there-is
? There ____ a cat on the roof.|is|are|have
? There ____ three bedrooms.|are|is|has
? ____ there a bank near here?|Is|Are|Does
? There ____ any chairs in the kitchen.|are not|is not|do not
= Il y a un lit dans la chambre.|There is a bed in the bedroom.|are have
= Il y a deux fenêtres.|There are two windows.|is window
= Y a-t-il un hôtel près d'ici ?|Is there a hotel near here?|Are it
# questions-do
? ____ you like cheese?|Do|Does|Are
? ____ your brother play football?|Does|Do|Is
? Does she ____ in Paris?|live|lives|living
? Where ____ you go yesterday?|did|do|were
= Tu aimes le café ?|Do you like coffee?|Does Are
= Où habites-tu ?|Where do you live?|does are
= Est-ce que ton père cuisine ?|Does your father cook?|Do cooks
# frequence
? She ____ late.|is never|never is|is not never
? I ____ coffee in the morning.|usually drink|am usually drink|usually drinks
? He ____ meat.|never eats|eats never|never eat
? They are ____ at home on Sundays.|often|much|many
= Je prends toujours un petit-déjeuner.|I always have breakfast.|never has
= Elle n'est jamais en retard.|She is never late.|always no
= Nous mangeons souvent du poisson.|We often eat fish.|eats oftenly
# have-got
? She ____ got two brothers.|has|have|is
? ____ you got a pen?|Have|Has|Do
? We ____ got any bread.|haven't|don't|hasn't
? My house ____ got a small garden.|has|have|is
= J'ai une nouvelle voiture.|I have got a new car.|has am
= Il a les yeux bleus.|He has got blue eyes.|have is
= As-tu une clé ?|Have you got a key?|Has Do
# temps-prep
? The train leaves ____ eight o'clock.|at|on|in
? We have a meeting ____ Friday.|on|at|in
? My birthday is ____ May.|in|on|at
? I read ____ the evening.|in|at|on
= La réunion est à neuf heures.|The meeting is at nine.|in on
= Je travaille le samedi matin.|I work on Saturday morning.|at in
= Elle est née en juin.|She was born in June.|on at
# imperatif
? ____ the door, please.|Close|To close|Closes
? ____ be late.|Don't|Not|Doesn't
? It is late. ____ go home.|Let's|Lets|Let us to
? Please ____ down.|sit|sitting|to sit
= Ne ferme pas la porte.|Don't close the door.|No Not
= Prends une chaise.|Take a chair.|Takes To
= Allons à la gare.|Let's go to the station.|Lets going
# ing
? I enjoy ____ in the garden.|working|work|to work
? She is good at ____.|cooking|cook|to cook
? We have finished ____ the room.|painting|paint|to paint
? Thank you for ____.|coming|come|to come
= J'aime lire le soir.|I like reading in the evening.|read reads
= Il déteste attendre.|He hates waiting.|wait hate
= Merci d'être venu.|Thank you for coming.|come to
# going-to
? I ____ going to call her tonight.|am|will|do
? Look at the sky: it is going to ____.|rain|raining|rains
? They are ____ to buy a house.|going|go|gone
? ____ you going to take the train?|Are|Do|Will
= Je vais apprendre l'anglais.|I am going to learn English.|go learning
= Elle va acheter un billet.|She is going to buy a ticket.|go buying
= Qu'est-ce que tu vas faire ?|What are you going to do?|go Do
# preterit-continu
? I ____ sleeping when you called.|was|were|am
? They ____ playing when it started to rain.|were|was|are
? She was reading when the phone ____.|rang|ring|has rung
? What were you ____ at eight?|doing|do|did
= Je cuisinais quand il est arrivé.|I was cooking when he arrived.|were cook
= Nous attendions le bus.|We were waiting for the bus.|was wait
= Qu'est-ce que tu faisais ?|What were you doing?|was did
# superlatifs
? It is the ____ room in the house.|biggest|bigger|most big
? This is the ____ expensive hotel.|most|more|much
? He is the ____ player of the team.|best|better|goodest
? Monday is the ____ day of the week.|worst|worse|baddest
= C'est le plus grand jardin.|It is the biggest garden.|bigger most
= Il est mon meilleur ami.|He is my best friend.|better goodest
= C'est le livre le plus intéressant.|It is the most interesting book.|much interestingest
# quantifieurs
? How ____ people work here?|many|much|few
? We do not have ____ time.|much|many|few
? There is ____ milk in the fridge.|a little|a few|many
? I have ____ questions.|a few|a little|much
= Combien ça coûte ?|How much is it?|many does
= Elle a beaucoup d'amis.|She has a lot of friends.|much have
= Il reste un peu de pain.|There is a little bread left.|few are
# have-to
? She ____ to get up early.|has|have|must
? It is free: you ____ pay.|don't have to|mustn't|haven't
? You ____ park here, it is forbidden.|mustn't|don't have to|haven't to
? Do we ____ to wait?|have|must|has
= Je dois travailler demain.|I have to work tomorrow.|has working
= Tu n'es pas obligé de venir.|You don't have to come.|mustn't doesn't
= Il ne faut pas fumer ici.|You mustn't smoke here.|don't to
# used-to
? I ____ to live here, but I moved.|used|use|was used
? He used to ____ a lot.|smoke|smoking|smoked
? Did you ____ to play an instrument?|use|used|using
? She didn't ____ to like cheese.|use|used|uses
= J'habitais à Lyon autrefois.|I used to live in Lyon.|use living
= Il jouait au football avant.|He used to play football.|use playing
= Elle ne buvait pas de café avant.|She didn't use to drink coffee.|used drinking
# relatifs
? The woman ____ lives next door is a doctor.|who|which|whose
? This is the key ____ opens the garage.|which|who|whose
? I know a man ____ son is a pilot.|whose|who|which
? That is the town ____ I was born.|where|which|whose
= L'homme qui a appelé est ici.|The man who called is here.|which whose
= C'est la maison où je suis né.|This is the house where I was born.|which who
= J'ai un ami dont le père est pilote.|I have a friend whose father is a pilot.|who his
# conditionnel-2
? If I ____ rich, I would travel.|were|am|will be
? If she had time, she ____ come.|would|will|had
? What would you do if you ____ your job?|lost|would lose|will lose
? If I ____ you, I would call him.|were|am|would be
= Si j'avais le temps, je lirais.|If I had time, I would read.|will have
= À ta place, j'accepterais.|If I were you, I would accept.|am will
= Que ferais-tu ?|What would you do?|will does
# perfect-continu
? I have been ____ for an hour.|waiting|waited|wait
? She ____ been studying since noon.|has|have|is
? It has been raining ____ this morning.|since|for|during
? They have been living here ____ two years.|for|since|from
= J'attends depuis une heure.|I have been waiting for an hour.|since am
= Il travaille ici depuis mai.|He has been working here since May.|for is
= Depuis combien de temps apprends-tu l'anglais ?|How long have you been learning English?|much are
# passif
? English is ____ all over the world.|spoken|speaking|spoke
? This bridge ____ built in 1990.|was|is being|has
? The letters will be ____ tomorrow.|sent|send|sending
? The book was written ____ a nurse.|by|from|of
= Le bureau est nettoyé chaque jour.|The office is cleaned every day.|clean cleaning
= La réunion a été annulée.|The meeting was cancelled.|has cancel
= Le colis sera livré demain.|The parcel will be delivered tomorrow.|is deliver
# discours-rapporte
? "I am tired." → He said he ____ tired.|was|is|be
? "I will help." → She said she ____ help.|would|will|is
? He ____ me that he was busy.|told|said|spoke
? She ____ that she liked it.|said|told|spoke to
= Il a dit qu'il était occupé.|He said he was busy.|told be
= Elle m'a dit qu'elle appellerait.|She told me she would call.|said calls
= Ils ont dit qu'ils aimaient la ville.|They said they liked the town.|told liking
# question-tags
? You are tired, ____ you?|aren't|are|don't
? He likes fish, ____ he?|doesn't|isn't|don't
? They didn't come, ____ they?|did|didn't|do
? She can swim, ____ she?|can't|can|doesn't
= Tu es français, n'est-ce pas ?|You are French, aren't you?|don't isn't
= Elle travaille ici, n'est-ce pas ?|She works here, doesn't she?|isn't don't
= Tu ne fumes pas, si ?|You don't smoke, do you?|are does
# articles
= J'ai un chien.|I have a dog.|an has
= Elle mange une pomme.|She eats an apple.|a eat
= Le chien est noir.|The dog is black.|A are
# quantite
= Nous avons besoin de pain.|We need some bread.|any needs
= Il n'y a pas de lait.|There is not any milk.|some are
= Voulez-vous du thé ?|Would you like some tea?|an Do
# lieu
= La clé est sur la table.|The key is on the table.|in under
= Le chat est sous la chaise.|The cat is under the chair.|on in
= La banque est à côté de la poste.|The bank is next to the post office.|of at
# comparatifs
= Un avion est plus rapide qu'un train.|A plane is faster than a train.|more that
= Cet hôtel est plus cher que celui-là.|This hotel is more expensive than that one.|most as
= Mon frère est plus grand que moi.|My brother is taller than me.|more tall
# modaux
= Tu devrais te reposer.|You should rest.|shoulds to
= Elle sait parler espagnol.|She can speak Spanish.|speaks to
= Vous devez respecter le délai.|You must meet the deadline.|musts to
# conditionnel
= S'il pleut, nous resterons à la maison.|If it rains, we will stay at home.|rain, would
= Je t'appellerai si je suis en retard.|I will call you if I am late.|would be
= Si tu te dépêches, j'attendrai.|If you hurry, I will wait.|hurried, would
# be-present
= Je suis content.|I am happy.|is are
= Elle est infirmière.|She is a nurse.|are Her
= Nous sommes amis.|We are friends.|is Us
# present-simple
= Il mange de la viande.|He eats meat.|eat Him
= Nous ne mangeons pas de viande.|We do not eat meat.|does eats
= La boutique ouvre à neuf heures.|The shop opens at nine.|open in
# present-continu
= Ils jouent dans le jardin.|They are playing in the garden.|is play
= Elle est en train d'ouvrir la fenêtre.|She is opening the window.|are open
= Je suis en train de lire un livre.|I am reading a book.|is read
# preterit
= J'ai acheté un billet hier.|I bought a ticket yesterday.|buyed buy
= Elle a envoyé son rapport.|She sent her report.|send sended
= Nous ne sommes pas allés à l'étranger.|We did not go abroad.|went gone
# present-perfect
= Nous avons terminé la réunion.|We have finished the meeting.|has finish
= Je ne suis jamais allé à l'étranger.|I have never been abroad.|has be
= Le prix vient d'augmenter.|The price has just gone up.|have went
# futur
= Je vais t'aider.|I will help you.|helps to
= Ce ne sera pas long.|It will not take long.|takes is
= Je pense qu'elle acceptera.|I think she will accept.|wills to
# verbe-to
= Je veux partir.|I want to leave.|leaving wants
= Elle m'a demandé de venir tôt.|She asked me to come early.|coming I
= Ils nous ont dit d'attendre.|They told us to wait.|said waiting
# cause
= Comme il était tard, nous sommes rentrés.|As it was late, we went home.|For of
= Nous sommes restés à cause de la pluie.|We stayed in because of the rain.|for as
= Il a été puni pour avoir menti.|He was punished for lying.|because lie
# indirecte
= Sais-tu où est la gare ?|Do you know where the station is?|does are
= Dites-moi pourquoi vous êtes parti.|Tell me why you left.|did leaving
= Je me demande quelle heure il est.|I wonder what time it is.|does are
# si-passe
= Si j'avais su, je serais venu.|If I had known, I would have come.|will came
= Si elle était partie plus tôt, elle aurait eu le train.|If she had left earlier, she would have caught the train.|has catched
= Nous aurions gagné si nous avions essayé.|We would have won if we had tried.|will win
# connecteurs
= Il lisait pendant que je cuisinais.|He read while I cooked.|during Unless
= Je n'irai pas à moins que tu viennes.|I will not go unless you come.|if comes
= Il faisait froid, pourtant il était en short.|Though it was cold, he wore shorts.|Despite But
# perfect-preterit
= Il travaille ici depuis dix ans.|He has worked here for ten years.|since works
= Nous avons signé le contrat il y a deux jours.|We signed the contract two days ago.|have since
= Es-tu déjà allé à Londres ?|Have you ever been to London?|Did was
# plus-que-parfait
= Le train était parti quand nous sommes arrivés.|The train had left when we arrived.|has leave
= Je ne l'avais pas connu avant.|I had not known him before.|have knew
= Elle avait déjà vu le film.|She had already seen the film.|has saw
# supposed
= Le colis devait arriver hier.|The parcel was supposed to arrive yesterday.|is suppose
= Tu devais m'appeler.|You were supposed to call me.|was calling
= Nous devions nous voir à midi.|We were supposed to meet at noon.|did meeting
`;

export interface Trou {
  phrase: string;
  reponse: string;
  autres: string[];
}
export interface AOrdonner {
  francais: string;
  anglais: string;
  /** Mots en trop, à ne pas utiliser. */
  leurres: string[];
}

export const PRATIQUE = new Map<string, { trous: Trou[]; ordre: AOrdonner[] }>();

let courant = { trous: [] as Trou[], ordre: [] as AOrdonner[] };
for (const ligne of TEXTE.trim().split('\n')) {
  const reste = ligne.slice(2);
  if (ligne.startsWith('#')) {
    courant = { trous: [], ordre: [] };
    PRATIQUE.set(reste, courant);
  } else if (ligne.startsWith('?')) {
    const [phrase, reponse, ...autres] = reste.split('|') as [string, string, ...string[]];
    courant.trous.push({ phrase, reponse, autres });
  } else {
    const [francais, anglais, leurres] = reste.split('|') as [string, string, string];
    courant.ordre.push({ francais, anglais, leurres: leurres.split(' ') });
  }
}

/**
 * Règles ajoutées après la première version, avec le niveau qui les fait découvrir (2 questions chacune).
 * Toujours ajouter à la fin d'un niveau, sans toucher à l'existant : personne ne perd sa progression,
 * et le niveau déjà réussi le reste, avec un signal « nouveauté » (voir niveaux.figes.json).
 */
export const AJOUTS: [niveau: number, coursId: string][] = [
  [1, 'possessifs'], [2, 'pluriel'], [3, 'there-is'], [4, 'questions-do'], [5, 'pronoms'], [6, 'frequence'],
  [7, 'have-got'], [8, 'temps-prep'], [9, 'imperatif'], [10, 'ing'], [11, 'going-to'], [12, 'preterit-continu'],
  [13, 'superlatifs'], [14, 'quantifieurs'], [15, 'have-to'], [16, 'used-to'], [17, 'relatifs'],
  [18, 'conditionnel-2'], [19, 'perfect-continu'], [20, 'passif'], [21, 'discours-rapporte'], [22, 'question-tags'],
];
