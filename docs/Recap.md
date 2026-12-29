# Récap : application d'apprentissage de l'anglais

## L'application

Application mobile installable (PWA), hors ligne, sans compte : flashcards, parcours à niveaux avec défi de fin, exercices (vocabulaire, grammaire, conjugaison), leçons, historique par thème, gamification. Nom : **Mots en poche**.

## Avancement

- [x] Étape 1 : base du projet (navigation, thèmes, icônes, hors ligne)
- [x] Étape 2 : contenu (mots, niveaux, exercices, cours)
- [x] Étape 3 : jouer un niveau
- [x] Étape 4 : chrono et flashcards
- [x] Étape 5 : historique et recherche
- [x] Étape 6 : récompenses et profil
- [x] Étape 7 : graphique et réglages
- [x] Étape 8 : sauvegarde
- [x] Étape 9 : finition
- [x] Mise en ligne : https://matheopoyet.github.io/mots-en-poche/
- [x] Refonte visuelle (2026-12-17) : palette lavande, carte des niveaux en chemin, flashcards adoucies
- [x] Objectif quotidien de 20 minutes avec vue de la semaine et rappel chaque jour (2026-12-22)
- [x] Rappel par lien Google Agenda (Android n'ouvre pas le fichier .ics avec Google Agenda) ; le fichier reste pour les autres agendas (2026-12-29)
- [x] Révision par séries : séries conseillées, refaire librement, réponse en choix puis saisie (2026-12-22)
- [x] Bruitages et vibration, avec leurs réglages dans le profil (2026-12-23)
- [x] 22 règles ajoutées (42 cours), entraînement en phrases dans les leçons, nouveautés signalées sur les niveaux réussis (2026-12-23)

## Ce qui est fait

- 788 mots en 24 thèmes : les 6 thèmes de départ, puis les notes personnelles de vocabulaire (ajoutées le 2026-12-17). Un thème peut couvrir plusieurs niveaux.
- 105 niveaux de 8 mots, de 10 à 12 exercices. La difficulté monte jusqu'au niveau 5 puis reste au maximum (3 vies, 20 s, 80 % au défi). Le dernier niveau d'un thème se complète avec ses premiers mots. La carte est repliée par thème.
- Grammaire et conjugaison à partir du niveau 7 : 2 + 2 questions tirées à tour de rôle d'une banque de 60, liées à 20 cours.
- À trancher : garder le déblocage en une seule file (il faut réussir 104 niveaux pour atteindre le dernier) ou ouvrir chaque thème séparément.
- 6 cours de grammaire et 6 de conjugaison.
- On peut jouer : vocabulaire, exercices avec vies, défi, étoiles, XP, série et déblocage du niveau suivant.
- Quitter une partie la garde ; commencer un autre niveau l'abandonne.
- « Revoir la règle » montre le cours sans ses exemples, qui donneraient parfois la réponse.
- Sans voix anglaise, l'exercice d'écoute affiche la phrase à recopier.
- Chrono par question (doublé pour les paires et l'écoute), désactivable dans le profil. Quitter puis reprendre relance le chrono.
- Flashcards à retourner, avec prononciation. Réviser en avance ne fait pas monter la maîtrise.
- Historique des mots rencontrés, par thème, avec recherche, détail et révision d'un thème.
- Profil : rang, 7 badges, meilleurs scores, XP des 8 dernières semaines, réglages.
- Sauvegarde JSON, export CSV, test de sauvegarde, restauration, effacement total, rappel après 7 jours sans sauvegarde.

## Décisions et conséquences sur l'application

| Décision | Ce que ça change pour toi |
|---|---|
| Contenu en lecture seule | Tu ne peux ni ajouter ni corriger un mot dans l'application. Un changement passe par le code (`src/features/catalogue/`). |
| Voix du téléphone pour la prononciation et l'écoute | **Une voix anglaise doit être installée sur le téléphone** pour que ça marche hors ligne. Le son dépend du téléphone. Sans voix, l'exercice d'écoute se réduit à recopier la phrase affichée. Les attributs `prononciation` et `audio` ont été retirés du DCM. |
| Un seul graphique (XP par semaine) | Pas de page de statistiques. |
| Étape 6 « Récompenses » au lieu de « Modèles et records » | Badges, rangs et meilleurs scores. |
| Pas d'unités ni d'annulation de suppression | La seule suppression sera « Effacer toutes mes données », avec confirmation. |
| Règles provisoires (voir plus bas) | Modifiables facilement. |
| Nom « Mots en poche » | Affiché sous l'icône ; changeable avant la mise en ligne. |
| Contenu livré avec l'application, pas dans la base du téléphone | Une mise à jour apporte le nouveau contenu. La sauvegarde ne contiendra que ta progression. Renommer un mot anglais ferait perdre son suivi. |
| Style « doux et moderne » en lavande, pour tous les écrans (couleurs dans `src/app/styles.css`) | Toute l'application change de teinte d'un coup, en clair comme en sombre. Changer de palette = modifier les variables en haut du fichier. Les écrans de partie, profil et leçons n'ont que les couleurs et les arrondis, pas de refonte. |
| Carte des niveaux en chemin qui serpente, un bandeau repliable par thème | Un seul chemin traverse tous les thèmes. Au départ, le thème en cours et les deux suivants sont ouverts ; les autres se déplient d'un toucher. Chaque niveau occupe une hauteur fixe (168 px) : la carte est longue, elle se place seule sur le niveau à jouer. Les niveaux verrouillés montrent un cadenas et « Niveau N », sans la phrase « Réussis le niveau N-1 » (elle reste dite aux lecteurs d'écran). |
| Une icône emoji par thème (`src/features/niveaux/icones.tsx`) | Un thème ajouté plus tard prend 📘 tant qu'on ne lui donne pas d'icône dans ce fichier. L'aspect des emoji dépend du téléphone. |
| Étoiles en doré (`--etoile`) au lieu de la couleur d'accent | Les étoiles se distinguent des boutons. Elles sont décoratives : le nombre d'étoiles reste annoncé en texte. |
| Animations modérées (pulsation du niveau en cours, fondu de la traduction, appui sur les boutons) | Coupées automatiquement si le téléphone demande de réduire les animations. Pas de confettis ni de mascotte. |
| Voix enregistrées (Kokoro, licence Apache 2.0) livrées avec l'app, avec le choix américaine, britannique ou voix du téléphone, et la vitesse, dans le profil (`src/app/audio.ts`, `src/app/voix.ts`) | La voix est la même sur tous les téléphones. L'app grossit d'environ 10 Mo par voix, sans alourdir l'installation : un fichier n'est téléchargé que quand on l'écoute, puis gardé pour le hors ligne ; un bouton du profil télécharge toute la voix d'un coup. Un mot ou une phrase ajouté au catalogue n'a pas de fichier tant qu'on ne relance pas `scripts/audio/generer.py` : l'app lit alors la voix du téléphone. Le choix de voix et la vitesse restent sur le téléphone, hors sauvegarde. |
| Objectif de 10, 20 ou 30 minutes par jour (20 par défaut), compté en temps réellement passé dans l'app (`src/features/objectif/temps.ts`) | Le compteur avance seulement quand l'écran est visible et qu'on a touché l'app il y a moins d'une minute, par pas de 5 secondes. Une partie laissée ouverte sans y toucher ne compte pas. Étudier hors de l'app (à l'oral par exemple) ne compte pas non plus. Les secondes de chaque jour sont gardées dans les réglages (`secondes:AAAA-MM-JJ`), donc elles sont dans la sauvegarde. |
| Rappel quotidien par un événement de calendrier (fichier .ics à ajouter depuis le profil) plutôt que par une notification de l'app | Une appli web ne peut pas programmer une notification à heure fixe sans serveur : elle sonnerait seulement si l'app était ouverte. Le calendrier du téléphone sonne chaque jour à l'heure choisie, même app fermée et hors ligne. En contrepartie, il faut ajouter le rappel soi-même une fois, et le refaire si on change l'heure ou la durée (l'événement est remplacé). Le rappel sonne aussi quand l'objectif du jour est déjà atteint. |
| Révision par séries de 8 mots (un niveau), avec des séries conseillées calculées carte par carte (`src/features/revision/`) | La série dit seulement « 5 mots à revoir » : le calendrier reste celui de chaque mot, car on n'oublie pas tous les mots au même rythme. Une série à 100 % n'est donc pas repoussée en bloc : chaque mot revient quand son tour vient (1, 3, 7, 14, 30, 60 puis 120 jours si on réussit toujours à l'échéance). Un mot oublié revient le lendemain, après être repassé dans la séance jusqu'à être retrouvé une fois. Les cartes d'un niveau sont créées avec une première révision le lendemain. |
| Refaire une série quand on veut, sans fausser le calendrier | Une réussite avant l'échéance est comptée mais ne repousse rien (revoir un mot encore frais apporte peu). Un oubli, même en avance, ramène le mot au lendemain. S'entraîner sans fin n'a donc aucun risque de croire qu'un mot est acquis alors qu'il ne l'est pas. |
| Réponse en choix multiples pour les mots fragiles (paliers 0 et 1), à écrire dès le palier 2, et un mode « sans écrire » | Retrouver le mot en l'écrivant fixe mieux la mémoire que le reconnaître. Sans écrire (transport, pas le temps), tout passe en 6 choix. Un mot jamais écrit plafonne au palier 3 (7 jours) : il faut l'écrire une fois pour être « maîtrisé ». Une faute de frappe est tolérée dès 5 lettres, avec un bouton pour corriger si l'app se trompe. Le choix du mode reste sur le téléphone. |
| Bruitages de Kenney (licence CC0) pour les réponses, la fin d'un niveau ou d'une série, l'objectif du jour et les badges ; vibration sur les réponses (`src/app/sons.ts`, `public/sons/`) | Gratuit et libre d'utilisation, environ 60 Ko préchargés avec l'app, donc disponibles hors ligne. Les sons et la vibration sont activés au départ et se coupent séparément dans le profil ; le choix reste sur le téléphone. La vibration ne marche pas sur iPhone. Le mode silencieux du téléphone ne coupe pas forcément les sons d'une page web : le réglage du profil est le moyen sûr. |
| Les règles ajoutées après coup sont placées à la fin des niveaux 1 à 22 (2 questions chacune, `AJOUTS` dans `pratique.ts`) ; le défi ne change pas | Personne ne perd sa progression et un nouveau joueur rencontre tôt les règles de base. Un niveau déjà réussi le reste et affiche « Nouveau » jusqu'à ce qu'on réponde aux nouvelles questions. Ces niveaux ont 2 questions de plus pour le même nombre de vies, et les nouvelles arrivent en dernier. |
| On ajoute au contenu, on ne déplace rien : la progression est liée au numéro de niveau et à l'identifiant d'exercice (`niveaux.figes.json`, test) | Le test échoue si un ajout décale un niveau. Ajouter un mot à un thème existant décalerait tout : mettre les nouveaux mots dans un nouveau thème à la fin, ou prévoir leur ajout en fin de niveau. Les banques `GRAMMAIRE` et `CONJUGAISON` ne doivent plus changer : les niveaux 7 et suivants tournent dedans. |
| Entraînement par règle : jusqu'à 5 phrases à compléter et 3 à reconstruire avec 2 mots leurres écrits à la main, une phrase ratée revient à la fin | Sans clavier. Remettre dans l'ordre fait construire la phrase, pas seulement reconnaître la forme. |
| Calendrier par règle : sans faute, l'intervalle s'allonge (1, 3, 7, 14, 30 jours…) ; une faute, revoir demain ; plusieurs, repartir du début | Même principe que les mots. Les règles conseillées (3 au plus) passent les nouveautés d'abord. Le suivi est dans les réglages, donc dans la sauvegarde. |
| Pas d'icônes dans la barre du bas, pas de bouton « Continuer » | La barre reste en texte. Retrouver sa place passe par le niveau marqué « Commencer » ou « Reprendre » dans le thème ouvert. |

## Règles provisoires

- Score : pourcentage de bonnes réponses au défi. Réussite à 60 % (niveaux 1-2), 70 % (3-4), 80 % (5-6).
- Étoiles : 1 si réussi, 2 à partir de 80 %, 3 à 100 %.
- Révisions : 1, 3, 7, 14 puis 30 jours.
- Chrono : par question, doublé pour les paires et l'écoute.
- Rangs : Débutant, Apprenti (200 XP), Confirmé (600), Expert (1200).
- Série : les jours où un niveau est réussi (la révision seule ne compte pas).
- XP et série : seulement si le défi est réussi. Les XP sont ceux des bonnes réponses, exercices et défi.
- Le défi ne retire pas de vies.
- Un niveau terminé peut être rejoué.

## Documents

| Fichier | Contenu |
|---|---|
| `uml/UC.puml` | Cas d'utilisation |
| `uml/DCM.puml` | Classes métier |
| `uml/DSS.puml` | Séquences système |
| `uml/DCP.puml` | Classes participantes |
| `uml/DSC.puml` | Séquences de conception |
| `Glossaire.md` | Termes du domaine |

## Choix de modélisation

- Grammaire et conjugaison sont des valeurs de `Exercice.domaine`.
- L'historique n'a pas de classe : ce sont les flashcards, regroupées par thème.
- Le code n'enregistre que les parties, les flashcards et les réglages. `ProgressionNiveau`, les badges, les XP totaux et la série du DCM sont recalculés à partir des parties (ta consigne : ne rien stocker qui se recalcule).
- Dans le code : les écrans sont les dialogues du DCP, les actions les contrôles, les types de `src/db/types.ts` les entités.

## À trancher

- [ ] Garder ou changer les rangs, les badges et la règle de série.
- [ ] `UC.puml` donne des XP à chaque niveau joué, les autres diagrammes seulement en cas de réussite (l'application suivra la seconde règle).
- [ ] Notation attendue par le prof.
