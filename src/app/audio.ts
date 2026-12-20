// Lecture des fichiers son livrés avec l'appli (voix Kokoro, générées par scripts/audio).
// Chaque voix a son dossier public/audio/<voix>/ avec un index.json { texte: fichier }.
// Les fichiers lus sont gardés dans le cache du navigateur : ils marchent ensuite hors ligne.
// Le choix de la source reste sur l'appareil (localStorage), hors de la sauvegarde.

export type Moteur = 'us' | 'uk' | 'telephone';
export const MOTEURS: [Moteur, string][] = [['us', 'Américaine'], ['uk', 'Britannique'], ['telephone', 'Téléphone']];

const DOSSIER = { us: 'audio/us/', uk: 'audio/uk/' } as const;
const CACHE = 'mots-audio';

type Index = Record<string, string>;
const index: Partial<Record<'us' | 'uk', Index>> = {};
const ecouteurs = new Set<() => void>();
let enCours: HTMLAudioElement | undefined;

const prevenir = () => ecouteurs.forEach((f) => f());

export function suivreAudio(f: () => void): () => void {
  ecouteurs.add(f);
  return () => void ecouteurs.delete(f);
}

export function moteurChoisi(): Moteur {
  const m = localStorage.getItem('moteur');
  return m === 'uk' || m === 'telephone' ? m : 'us';
}

export function memoriserMoteur(moteur: Moteur): void {
  localStorage.setItem('moteur', moteur);
  prevenir();
  void chargerIndex(moteur);
}

/** Vrai quand la voix choisie est un fichier son et que sa liste est chargée. */
export function audioPret(): boolean {
  const m = moteurChoisi();
  return m !== 'telephone' && !!index[m];
}

const adresse = (chemin: string) => new URL(chemin, document.baseURI);

async function cache(): Promise<Cache | undefined> {
  return globalThis.caches?.open(CACHE);
}

/** Charge la liste des fichiers d'une voix : réseau d'abord, puis cache si on est hors ligne. */
export async function chargerIndex(moteur: Moteur): Promise<void> {
  if (moteur === 'telephone' || index[moteur]) return;
  const requete = new Request(adresse(`${DOSSIER[moteur]}index.json`));
  const stock = await cache().catch(() => undefined);
  try {
    const reponse = await fetch(requete);
    if (!reponse.ok) throw new Error(String(reponse.status));
    void stock?.put(requete, reponse.clone());
    index[moteur] = (await reponse.json()) as Index;
  } catch {
    const garde = await stock?.match(requete);
    if (garde) index[moteur] = (await garde.json()) as Index;
  }
  prevenir();
}

export const preparerAudio = (): void => void chargerIndex(moteurChoisi());

function fichierPour(texte: string): string | undefined {
  const m = moteurChoisi();
  if (m === 'telephone') return undefined;
  const fichier = index[m]?.[texte];
  return fichier && DOSSIER[m] + fichier;
}

/** Le fichier, depuis le cache s'il y est, sinon depuis le réseau (et on le garde). */
async function recuperer(chemin: string): Promise<Blob> {
  const requete = new Request(adresse(chemin));
  const stock = await cache().catch(() => undefined);
  const garde = await stock?.match(requete);
  if (garde) return garde.blob();
  const reponse = await fetch(requete);
  if (!reponse.ok) throw new Error(String(reponse.status));
  void stock?.put(requete, reponse.clone());
  return reponse.blob();
}

/** Joue le fichier du texte s'il existe. Rend faux s'il n'y en a pas ; `repli` sert si la lecture échoue. */
export function jouerFichier(texte: string, vitesse: number, repli: () => void): boolean {
  const chemin = fichierPour(texte);
  if (!chemin) return false;
  globalThis.speechSynthesis?.cancel();
  enCours?.pause();
  void recuperer(chemin)
    .then((blob) => {
      const source = URL.createObjectURL(blob);
      const son = new Audio(source);
      son.defaultPlaybackRate = vitesse;
      son.playbackRate = vitesse;
      son.addEventListener('ended', () => URL.revokeObjectURL(source));
      enCours = son;
      return son.play();
    })
    .catch(repli);
  return true;
}

/** Télécharge tous les fichiers d'une voix pour les avoir hors ligne. */
export async function telechargerVoix(
  moteur: Moteur,
  progression: (faits: number, total: number) => void,
): Promise<{ faits: number; total: number }> {
  await chargerIndex(moteur);
  const liste = moteur === 'telephone' ? [] : Object.values(index[moteur] ?? {});
  let faits = 0;
  let suivant = 0;
  const travailleur = async () => {
    while (suivant < liste.length) {
      const fichier = liste[suivant++]!;
      try {
        await recuperer(DOSSIER[moteur as 'us' | 'uk'] + fichier);
        faits++;
      } catch {
        // Un fichier raté n'arrête pas les autres : le total final dit combien manquent.
      }
      progression(faits, liste.length);
    }
  };
  await Promise.all([travailleur(), travailleur(), travailleur(), travailleur()]);
  return { faits, total: liste.length };
}
