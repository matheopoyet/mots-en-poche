// Dessine les icônes de l'appli (deux cartes superposées) : node scripts/icones.mjs
import { writeFileSync } from 'node:fs';
import { crc32, deflateSync } from 'node:zlib';

const FOND = [75, 63, 209];
const ARRIERE = [174, 166, 255];
const CARTE = [255, 255, 255];

function dansRect(x, y, [gx, gy, l, h, r]) {
  const dx = Math.max(gx + r - x, 0, x - (gx + l - r));
  const dy = Math.max(gy + r - y, 0, y - (gy + h - r));
  return x >= gx && x <= gx + l && y >= gy && y <= gy + h && dx * dx + dy * dy <= r * r;
}

// Formes en coordonnées 0..100, de l'arrière vers l'avant ; tout tient dans la zone sûre maskable.
const FORMES = [
  [[36, 22, 38, 48, 6], ARRIERE],
  [[26, 30, 38, 48, 6], CARTE],
  [[33, 43, 24, 6, 3], FOND],
  [[33, 56, 16, 6, 3], ARRIERE],
];

function bloc(type, donnees) {
  const corps = Buffer.concat([Buffer.from(type), donnees]);
  const sortie = Buffer.alloc(corps.length + 8);
  sortie.writeUInt32BE(donnees.length, 0);
  corps.copy(sortie, 4);
  sortie.writeUInt32BE(crc32(corps), corps.length + 4);
  return sortie;
}

function png(taille) {
  const lignes = Buffer.alloc(taille * (taille * 3 + 1));
  for (let y = 0; y < taille; y++) {
    for (let x = 0; x < taille; x++) {
      let couleur = FOND;
      for (const [rect, c] of FORMES) {
        if (dansRect(((x + 0.5) * 100) / taille, ((y + 0.5) * 100) / taille, rect)) couleur = c;
      }
      lignes.set(couleur, y * (taille * 3 + 1) + 1 + x * 3);
    }
  }
  const entete = Buffer.alloc(13);
  entete.writeUInt32BE(taille, 0);
  entete.writeUInt32BE(taille, 4);
  entete.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    bloc('IHDR', entete),
    bloc('IDAT', deflateSync(lignes)),
    bloc('IEND', Buffer.alloc(0)),
  ]);
}

for (const [nom, taille] of [['icone-192', 192], ['icone-512', 512], ['icone-maskable-512', 512], ['apple-touch-icon', 180]]) {
  writeFileSync(new URL(`../public/${nom}.png`, import.meta.url), png(taille));
}
