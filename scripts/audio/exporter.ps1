# Écrit scripts/audio/textes.json à partir du catalogue de mots. À lancer depuis la racine du projet :
#   powershell -File scripts/audio/exporter.ps1
$ErrorActionPreference = 'Stop'
$tmp = 'scripts/audio/.tmp'
New-Item -ItemType Directory -Force $tmp | Out-Null
npx rolldown scripts/audio/export.ts --platform node --format esm --file "$tmp/export.mjs"
if ($LASTEXITCODE -ne 0) { throw 'La compilation a échoué.' }
node "$tmp/export.mjs"
