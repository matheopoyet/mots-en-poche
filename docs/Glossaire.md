# Glossaire : application d'apprentissage de l'anglais

Termes du domaine, communs à `UC.puml`, `DCM.puml` et au futur code. La colonne « Nom dans le modèle » donne le nom à employer dans les diagrammes.

| Terme | Nom dans le modèle | Définition |
|---|---|---|
| Apprenant | `Apprenant` | Personne qui utilise l'application pour apprendre l'anglais. |
| Association de paires | `AssociationPaires` | Exercice qui consiste à relier les éléments qui vont ensemble. |
| Badge | `Badge` | Récompense liée à un objectif. |
| Badge obtenu | `BadgeObtenu` | Badge gagné par un apprenant, avec sa date d'obtention. |
| Compréhension orale | `ComprehensionOrale` | Exercice où la voix du téléphone lit une phrase en anglais. |
| Cours | `Cours` | Explication d'un point de grammaire ou de conjugaison. |
| Cours de conjugaison | `CoursConjugaison` | Cours qui porte sur un temps et son tableau de formes. |
| Cours de grammaire | `CoursGrammaire` | Cours qui porte sur une règle de grammaire. |
| Défi (boss) | `Defi` | Épreuve de fin de niveau. La réussir débloque le niveau suivant. |
| Difficulté | `Niveau.difficulte` | Degré d'exigence d'un niveau : mots plus rares, réponses à écrire ou à écouter, moins de vies, moins de temps. |
| Domaine | `Domaine` | Matière travaillée par un exercice : vocabulaire, grammaire ou conjugaison. |
| Étoiles | `ProgressionNiveau.etoiles` | Note de réussite d'un niveau par un apprenant. |
| Exercice | `Exercice` | Question à laquelle l'apprenant répond dans un niveau. |
| Flashcard | `Flashcard` | Carte d'un mot pour un apprenant, avec sa maîtrise et sa prochaine révision. |
| Historique | (aucune classe) | Ensemble des flashcards d'un apprenant, classées par thème. |
| Leçons | (aucune classe) | Partie de l'application qui réunit les cours et les flashcards. |
| Maîtrise | `Maitrise` | État de connaissance d'un mot : nouveau, à revoir, en cours ou maîtrisé. |
| Mot | `Mot` | Entrée de vocabulaire : terme anglais, traduction et phrase d'exemple. La voix du téléphone le prononce. |
| Niveau | `Niveau` | Étape du parcours, avec ses mots, ses exercices et son défi. |
| Partie | `Partie` | Une tentative d'un apprenant sur un niveau. |
| Phrase à trous | `PhraseATrous` | Exercice où il faut compléter le mot manquant d'une phrase. |
| Progression | `ProgressionNiveau` | Situation d'un apprenant sur un niveau : état, étoiles et meilleur score. |
| QCM | `QCM` | Question à choix multiple. |
| Rang | `Apprenant.rang` | Titre de l'apprenant, affiché sur son profil. |
| Réponse | `Reponse` | Ce que l'apprenant a saisi ou choisi pour un exercice pendant une partie. |
| Révision | `Flashcard.prochaineRevision` | Nouveau passage sur un mot, programmé après l'auto-évaluation « su » ou « à revoir ». |
| Score | `Partie.score` | Résultat chiffré d'une partie. |
| Série (streak) | `Apprenant.serieJours` | Nombre de jours d'activité consécutifs. |
| Thème | `Theme` | Catégorie qui regroupe des mots. Chaque mot a un seul thème. |
| Traduction | `Traduction` | Exercice où il faut traduire un texte à l'écrit. |
| Vie | `Partie.viesRestantes` | Droit à l'erreur pendant une partie. Une mauvaise réponse en retire une. |
| XP | `Apprenant.xpTotal` | Points d'expérience cumulés par l'apprenant. |

## Termes à ne pas confondre

- **Niveau et partie** : le niveau est le même pour tout le monde ; la partie est une tentative d'un apprenant sur ce niveau.
- **Mot et flashcard** : le mot appartient au contenu de l'application ; la flashcard suit ce mot pour un apprenant.
- **Score, étoiles et XP** : le score vaut pour une partie, les étoiles pour un niveau, les XP pour tout le parcours.
- **Leçon et cours** : « Leçons » désigne la partie de l'application ; un cours est un contenu qu'on y lit.

## Règles encore à définir

- Calcul du score, des étoiles et des XP.
- Liste des rangs et seuils pour les atteindre.
- Effet d'une partie sans vie restante.
- Délais entre deux révisions.
- Événement qui compte pour la série : partie jouée seulement, ou aussi révision de flashcards.
