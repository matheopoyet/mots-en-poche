import { useState, type ChangeEvent } from 'react';
import { Feuille } from '../../app/Feuille';
import { appliquerTheme } from '../../app/theme';
import { ecrireReglage, lireReglage } from '../../db/reglages';
import { base } from '../../db/schema';
import { jourDe } from '../../lib/dates';
import { telecharger } from '../../lib/telechargement';
import { analyser, effacerTout, exporter, restaurer, tester, versCsv, type Sauvegarde } from './sauvegarde';

/** La base fait foi ; localStorage n'en garde qu'une copie pour le démarrage. */
async function reappliquerTheme() {
  const theme = await lireReglage(base, 'theme');
  if (theme) localStorage.setItem('theme', theme);
  else localStorage.removeItem('theme');
  appliquerTheme();
}

export function MesDonnees() {
  const [message, setMessage] = useState('');
  const [aImporter, setAImporter] = useState<{ sauvegarde: Sauvegarde; ignorees: number }>();
  const [effacement, setEffacement] = useState(false);

  async function exporterJson() {
    telecharger(`mots-en-poche-${jourDe(new Date())}.json`, JSON.stringify(await exporter(base)), 'application/json');
    await ecrireReglage(base, 'dernierExport', String(Date.now()));
    setMessage('Sauvegarde téléchargée.');
  }

  async function choisirFichier(e: ChangeEvent<HTMLInputElement>) {
    const champ = e.target;
    const fichier = champ.files?.[0];
    if (!fichier) return;
    try {
      setAImporter(analyser(await fichier.text()));
      setMessage('');
    } catch (erreur) {
      setMessage((erreur as Error).message);
    }
    champ.value = '';
  }

  async function importer() {
    try {
      await restaurer(base, aImporter!.sauvegarde);
      await reappliquerTheme();
      setMessage('Données restaurées.');
    } catch {
      setMessage("Échec de l'import : rien n'a été changé.");
    }
    setAImporter(undefined);
  }

  return (
    <div className="liste">
      <button type="button" onClick={() => void exporterJson()}>Sauvegarder (JSON)</button>
      <button type="button" onClick={async () => telecharger('mots-appris.csv', versCsv(await base.flashcards.toArray()), 'text/csv;charset=utf-8')}>
        Exporter les mots (CSV)
      </button>
      <button type="button" onClick={async () => setMessage((await tester(base)) ? 'La sauvegarde est fidèle.' : 'La sauvegarde diffère de tes données.')}>
        Tester la sauvegarde
      </button>
      <label htmlFor="import">Restaurer une sauvegarde</label>
      <input id="import" type="file" accept="application/json,.json" onChange={(e) => void choisirFichier(e)} />
      <button type="button" className="danger" onClick={() => setEffacement(true)}>Effacer toutes mes données</button>
      <p role="status">{message}</p>

      {aImporter && (
        <Feuille titre="Remplacer tes données ?" fermer={() => setAImporter(undefined)}>
          <p>
            La sauvegarde du {aImporter.sauvegarde.exportedAt.slice(0, 10)} contient {aImporter.sauvegarde.data.parties.length} parties,{' '}
            {aImporter.sauvegarde.data.flashcards.length} flashcards et {aImporter.sauvegarde.data.reglages.length} réglages.
          </p>
          {aImporter.ignorees > 0 && <p>{aImporter.ignorees} lignes ne correspondent à aucun contenu et seront ignorées.</p>}
          <p>Tes données actuelles seront remplacées.</p>
          <button type="button" className="danger large" onClick={() => void importer()}>Remplacer</button>
        </Feuille>
      )}
      {effacement && (
        <Feuille titre="Tout effacer ?" fermer={() => setEffacement(false)}>
          <p>Progression, flashcards et réglages seront perdus. C'est définitif sans sauvegarde.</p>
          <button
            type="button" className="danger large"
            onClick={async () => {
              await effacerTout(base);
              await reappliquerTheme();
              setEffacement(false);
              setMessage('Toutes les données sont effacées.');
            }}
          >
            Oui, tout effacer
          </button>
        </Feuille>
      )}
    </div>
  );
}
