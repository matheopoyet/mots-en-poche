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
