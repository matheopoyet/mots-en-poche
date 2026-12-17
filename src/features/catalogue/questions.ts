// Banque de questions des niveaux 7 et suivants : cours | phrase | bonne réponse | deux autres choix.
const lire = (texte: string) =>
  texte
    .trim()
    .split('\n')
    .map((ligne) => {
      const [coursId, phrase, reponse, a, b] = ligne.split('|') as [string, string, string, string, string];
      return { coursId, phrase, reponse, autres: [a, b] };
    });

export const GRAMMAIRE = lire(`
verbe-to|I want ____ English.|to learn|learning|learn
cause|We stayed in ____ the rain.|because of|because|as of
indirecte|Ask her how big ____.|the team was|was the team|did the team
si-passe|If I ____ known, I would have come.|had|have|would
connecteurs|He works ____ she sleeps.|while|during|unless
articles|He is ____ honest man.|an|a|the
verbe-to|She asked me ____ early.|to come|come|coming
cause|He was fined ____ parking there.|for|because|as
indirecte|Can you tell me where ____?|the station is|is the station|does the station
si-passe|If she had left earlier, she ____ the train.|would have caught|would catch|had caught
connecteurs|I will not go ____ you come with me.|unless|while|though
quantite|Do you have ____ questions?|any|some|a
verbe-to|They expect the price ____.|to fall|falling|fall
cause|____ it was late, we went home.|As|Because of|For
indirecte|I wonder what time ____.|it is|is it|does it
si-passe|We would have won if we ____ harder.|had tried|would try|have tried
connecteurs|____ it was cold, he wore shorts.|Though|Unless|Despite
lieu|The bank is next ____ the post office.|to|of|at
verbe-to|He told us ____ quiet.|to be|be|being
cause|We bought it ____ that price.|for|because|as
indirecte|Do you know if she ____ here?|works|does work|work
si-passe|If it had not rained, we ____ outside.|would have eaten|will eat|had eaten
connecteurs|The shop is small, ____ it is busy.|though|because|unless
comparatifs|This job is ____ than the last one.|better|more good|best
verbe-to|I would like you ____ this.|to sign|sign|signing
cause|The flight was cancelled ____ of fog.|because|as|since
indirecte|Please tell me why ____.|you left|did you leave|left you
si-passe|You ____ passed if you had revised.|would have|will have|had
modaux|You ____ wear a hard hat here.|must|must to|musts
verbe-to|We decided ____ the meeting.|to cancel|cancelling|cancel
`);

export const CONJUGAISON = lire(`
perfect-preterit|He ____ here for over a decade and still does.|has worked|worked|works
plus-que-parfait|I ____ him before we met again.|had known|have known|was knowing
supposed|The parcel ____ to arrive yesterday.|was supposed|supposed|is suppose
preterit|She ____ her report last night.|sent|has sent|send
present-perfect|I have never ____ to Japan.|been|went|go
be-present|The offices ____ closed today.|are|is|am
perfect-preterit|We ____ the contract two days ago.|signed|have signed|sign
plus-que-parfait|The train ____ when we arrived.|had left|has left|was leave
supposed|You ____ to call me.|were supposed|was supposed|are suppose
present-simple|The shop ____ at nine every day.|opens|open|is open
futur|Wait, I ____ you.|will help|help|am help
present-continu|Look, it ____ now.|is raining|rains|rain
perfect-preterit|____ you ever visited London?|Have|Did|Do
plus-que-parfait|She told me she ____ the film already.|had seen|has seen|saw have
supposed|He is ____ to work on Friday.|supposed|suppose|supposing
preterit|We ____ a great time at the fair.|had|have had|haves
conditionnel|If you ____, I will wait.|hurry|will hurry|hurried
present-perfect|The price ____ just gone up.|has|have|is
perfect-preterit|I ____ my keys yesterday.|lost|have lost|lose
plus-que-parfait|After he ____ lunch, he went out.|had eaten|has eaten|eating
supposed|We ____ supposed to meet at noon today.|were|was|did
be-present|She ____ in charge of sales.|is|are|be
futur|I am sure they ____ accept.|will|wills|are
present-simple|She ____ in Lyon.|does not live|do not live|not lives
perfect-preterit|She ____ in Paris since 2020.|has lived|lived|lives
plus-que-parfait|By noon, we ____ everything.|had finished|have finished|finishing
preterit|Did you ____ the invoice?|pay|paid|pays
present-continu|They ____ a new hub this year.|are building|are build|is building
conditionnel|She will call if she ____ time.|has|will have|have
present-perfect|We have ____ the files.|sent|send|sended
`);
