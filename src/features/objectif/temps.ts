// Temps passé dans l'appli : on compte les secondes où l'écran est visible et où on a touché
// l'appli il y a moins d'une minute. Le total du jour est gardé dans les réglages (« secondes:AAAA-MM-JJ »).
import { base, type Base } from '../../db/schema';
import { jourDe } from '../../lib/dates';
import { cleSecondes } from '../../lib/objectif';

const PAS = 5_000;
const INACTIF_APRES = 60_000;
const ECRIRE_TOUTES = 15;

/** Ajoute des secondes au total du jour, de façon atomique. */
export async function ajouterSecondes(db: Base, jour: string, secondes: number): Promise<void> {
  if (secondes <= 0) return;
  await db.transaction('rw', db.reglages, async () => {
    const cle = cleSecondes(jour);
    const avant = Number((await db.reglages.get(cle))?.valeur);
    await db.reglages.put({ cle, valeur: String((Number.isFinite(avant) ? avant : 0) + secondes), updatedAt: Date.now() });
  });
}

/** Lance le comptage ; rend la fonction qui l'arrête. */
export function suivreTemps(db: Base = base): () => void {
  let derniereAction = Date.now();
  let enAttente = 0;
  let ecriture = Promise.resolve();

  const vider = () => {
    const n = enAttente;
    enAttente = 0;
    const jour = jourDe(new Date());
    ecriture = ecriture.then(() => ajouterSecondes(db, jour, n)).catch(() => undefined);
  };
  const toucher = () => {
    derniereAction = Date.now();
  };
  const pas = () => {
    if (document.visibilityState !== 'visible' || Date.now() - derniereAction > INACTIF_APRES) return;
    enAttente += PAS / 1000;
    if (enAttente >= ECRIRE_TOUTES) vider();
  };
  const cacher = () => {
    if (document.visibilityState === 'hidden' && enAttente) vider();
  };

  const evenements = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const;
  for (const e of evenements) addEventListener(e, toucher, { passive: true, capture: true });
  document.addEventListener('visibilitychange', cacher);
  const minuteur = setInterval(pas, PAS);
  return () => {
    clearInterval(minuteur);
    for (const e of evenements) removeEventListener(e, toucher, { capture: true });
    document.removeEventListener('visibilitychange', cacher);
  };
}
