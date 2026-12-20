"""Génère les fichiers son (mp3) des mots et phrases avec la voix libre Kokoro-82M (licence Apache 2.0).

Entrée : scripts/audio/textes.json (voir exporter.ps1). Sortie : un mp3 par texte et un index.json
{texte: fichier}, que l'appli lira pour savoir quels textes ont un fichier.

Exemples (depuis la racine du projet, dans l'environnement virtuel de scripts/audio) :
  python scripts/audio/generer.py --echantillon 6          # 6 mots + 6 phrases dans audio-test/
  python scripts/audio/generer.py --voix bf_emma --echantillon 6
  python scripts/audio/generer.py                          # tout, dans public/audio/
"""
import argparse
import json
import subprocess
import sys
import tempfile
from pathlib import Path

RACINE = Path(__file__).resolve().parents[2]
TEXTES = RACINE / "scripts" / "audio" / "textes.json"

# Filtre ffmpeg : coupe le silence au début et à la fin, puis égalise le volume entre les clips.
FILTRE = (
    "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,"
    "areverse,silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05,areverse,"
    "loudnorm=I=-18:LRA=7:TP=-2"
)


def echantillon(entrees, n):
    """n mots et n phrases répartis sur tout le catalogue."""
    choisies = []
    for type_ in ("mot", "phrase"):
        liste = [e for e in entrees if e["type"] == type_]
        pas = max(len(liste) // n, 1)
        choisies += liste[::pas][:n]
    return choisies


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("--voix", default="af_heart", help="af_heart (US, défaut), af_bella, am_michael, bf_emma (UK), bm_george (UK)...")
    p.add_argument("--vitesse", type=float, default=1.0, help="Vitesse de la voix (l'appli peut ralentir ensuite).")
    p.add_argument("--echantillon", type=int, metavar="N", help="Ne génère que N mots et N phrases, dans audio-test/.")
    p.add_argument("--sortie", type=Path, help="Dossier de sortie (défaut : public/audio, ou audio-test avec --echantillon).")
    p.add_argument("--refaire", action="store_true", help="Régénère aussi les fichiers déjà présents.")
    args = p.parse_args()

    if not TEXTES.exists():
        sys.exit("textes.json manque : lance d'abord scripts/audio/exporter.ps1")
    entrees = json.loads(TEXTES.read_text(encoding="utf-8"))
    if args.echantillon:
        entrees = echantillon(entrees, args.echantillon)
    sortie = args.sortie or RACINE / ("audio-test" if args.echantillon else "public/audio")
    sortie.mkdir(parents=True, exist_ok=True)

    # Importés ici pour que --help marche sans les dépendances.
    import numpy as np
    import soundfile as sf
    from kokoro import KPipeline

    pipeline = KPipeline(lang_code=args.voix[0])  # a = anglais US, b = anglais UK
    index_chemin = sortie / "index.json"
    index = json.loads(index_chemin.read_text(encoding="utf-8")) if index_chemin.exists() else {}

    with tempfile.TemporaryDirectory() as tmp:
        for i, e in enumerate(entrees, 1):
            cible = sortie / e["fichier"]
            if cible.exists() and not args.refaire:
                index[e["texte"]] = e["fichier"]
                continue
            morceaux = [np.asarray(audio) for _, _, audio in pipeline(e["texte"], voice=args.voix, speed=args.vitesse)]
            if not morceaux:
                print(f"  ! rien généré pour : {e['texte']}")
                continue
            brut = Path(tmp) / "brut.wav"
            sf.write(brut, np.concatenate(morceaux), 24000)
            subprocess.run(
                ["ffmpeg", "-y", "-loglevel", "error", "-i", str(brut), "-af", FILTRE, "-ac", "1", "-ar", "24000", "-b:a", "40k", str(cible)],
                check=True,
            )
            index[e["texte"]] = e["fichier"]
            if i % 25 == 0 or i == len(entrees):
                print(f"{i}/{len(entrees)}")
                index_chemin.write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")

    index_chemin.write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
    taille = sum(f.stat().st_size for f in sortie.glob("*.mp3")) / 1e6
    print(f"Terminé : {len(index)} fichiers, {taille:.1f} Mo dans {sortie}")


if __name__ == "__main__":
    main()
