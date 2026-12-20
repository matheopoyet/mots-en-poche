# Audio des mots et des phrases

Génère un mp3 par mot et par phrase d'exemple avec la voix libre Kokoro-82M (licence Apache 2.0), pour remplacer la voix du téléphone. Tout se lance depuis la racine du projet.

## 1. Liste des textes

```powershell
powershell -File scripts/audio/exporter.ps1
```

Écrit `scripts/audio/textes.json` (un texte = un fichier mp3). Rien n'est téléchargé.

## 2. Installation (une fois)

```powershell
py -3.12 -m venv scripts/audio/.venv
scripts/audio/.venv/Scripts/python -m pip install torch --index-url https://download.pytorch.org/whl/cpu
scripts/audio/.venv/Scripts/python -m pip install -r scripts/audio/requirements.txt
```

Télécharge : torch (version CPU), kokoro et ses dépendances, puis au premier lancement le modèle Kokoro (environ 330 Mo, depuis Hugging Face). `ffmpeg` doit être dans le PATH.

## 3. Écouter un échantillon, puis tout générer

```powershell
scripts/audio/.venv/Scripts/python scripts/audio/generer.py --echantillon 6
scripts/audio/.venv/Scripts/python scripts/audio/generer.py --voix bf_emma --echantillon 6
scripts/audio/.venv/Scripts/python scripts/audio/generer.py --voix af_heart --sortie public/audio/us
scripts/audio/.venv/Scripts/python scripts/audio/generer.py --voix bf_emma --sortie public/audio/uk
```

- L'échantillon va dans `audio-test/` (ignoré par git). La génération complète va dans `public/audio/us` (américaine) et `public/audio/uk` (britannique), les dossiers que l'appli lit, et peut être reprise : les fichiers déjà faits sont gardés (`--refaire` pour tout recommencer).
- Voix : `af_heart`, `af_bella`, `am_michael` (américain) ; `bf_emma`, `bm_george` (britannique).
- Le son est généré à vitesse normale ; l'appli le ralentira selon le réglage du profil.

## Après l'ajout de mots

Relance `exporter.ps1`, puis les deux commandes de génération : seuls les nouveaux textes sont produits. Sans fichier, l'appli lit le texte avec la voix du téléphone.
