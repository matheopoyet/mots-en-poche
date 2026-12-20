// Liste les textes anglais que l'appli fait lire (mots et phrases d'exemple) : scripts/audio/textes.json.
// Lancé par scripts/audio/exporter.ps1, qui compile ce fichier avec rolldown puis l'exécute avec Node.
import { mkdirSync, writeFileSync } from 'node:fs';
import { MOTS } from '../../src/features/catalogue/mots';

interface Entree {
  texte: string;
  type: 'mot' | 'phrase';
  fichier: string;
}

/** Nom de fichier lisible : minuscules, sans accents, tirets. */
const nomDeFichier = (texte: string) =>
  texte
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 90);

const entrees: Entree[] = [];
const pris = new Set<string>();
const textesVus = new Set<string>();

function ajouter(texte: string, type: Entree['type']) {
  if (textesVus.has(texte)) return;
  textesVus.add(texte);
  // Deux textes différents peuvent donner le même nom : on ajoute alors un numéro.
  const base = `${type === 'mot' ? 'mot' : 'phrase'}-${nomDeFichier(texte)}`;
  let fichier = `${base}.mp3`;
  for (let n = 2; pris.has(fichier); n++) fichier = `${base}-${n}.mp3`;
  pris.add(fichier);
  entrees.push({ texte, type, fichier });
}

for (const mot of MOTS) {
  ajouter(mot.anglais, 'mot');
  ajouter(mot.exemple, 'phrase');
}

mkdirSync('scripts/audio', { recursive: true });
writeFileSync('scripts/audio/textes.json', JSON.stringify(entrees, null, 1));
const caracteres = entrees.reduce((s, e) => s + e.texte.length, 0);
console.log(`${entrees.length} textes (${entrees.filter((e) => e.type === 'mot').length} mots, ${entrees.filter((e) => e.type === 'phrase').length} phrases), ${caracteres} caractères.`);
