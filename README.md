# Mots en poche

Application personnelle pour apprendre l'anglais : installable sur téléphone, hors ligne, sans compte ni serveur. Niveaux, exercices, cours, flashcards, historique, badges et sauvegarde.

## Lancer

```
npm install
npm run dev       # développement
npm test          # tests
npm run build     # version à publier, dans dist/
npm run preview   # essayer cette version
```

## Mettre en ligne (HTTPS obligatoire pour installer l'application)

- **Sans Git** : `npm run build`, puis glisser le dossier `dist/` sur https://app.netlify.com/drop.
- **GitHub Pages** : créer un dépôt, y pousser ce dossier sur `main`, puis Settings → Pages → Source : « GitHub Actions ». Utiliser l'adresse e-mail `noreply` de GitHub pour les commits d'un dépôt public.

## Installer

- Android : Chrome → ⋮ → « Installer l'application ».
- iPhone : Safari → Partager → « Sur l'écran d'accueil ».

Après une mise à jour, la nouvelle version apparaît à l'ouverture suivante (il faut parfois recharger deux fois).

## Voix anglaise

La prononciation et l'écoute utilisent la voix du téléphone. Installer une voix anglaise (réglages de synthèse vocale) pour l'avoir hors ligne.

## Organisation

```
docs/          diagrammes (docs/uml), glossaire, récap
src/app/       coquille : routage, thème, voix, feuille modale, styles
src/db/        base locale (Dexie) et types
src/lib/       calculs purs (règles, dates, texte)
src/features/  un dossier par fonctionnalité
public/        icônes (générées par scripts/icones.mjs)
```
