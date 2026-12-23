import { useState, useSyncExternalStore } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { choixEnregistre, memoriserTheme } from '../../app/theme';
import { audioPret, memoriserMoteur, MOTEURS, moteurChoisi, suivreAudio, telechargerVoix } from '../../app/audio';
import {
  lire, memoriserVitesse, memoriserVoix, suivreVoix, vitesseChoisie, VITESSES, voixAnglaise, voixAnglaises,
} from '../../app/voix';
import { jouer, memoriserSons, memoriserVibration, sonsActifs, vibrationActive } from '../../app/sons';
import { ecrireReglage } from '../../db/reglages';
import { ReglageObjectif } from '../objectif/ReglageObjectif';
import { base } from '../../db/schema';
import { lireChoix } from '../../lib/theme';

function Choix<T extends string>({ titre, valeur, options, choisir }: {
  titre: string;
  valeur: T;
  options: [T, string][];
  choisir: (v: T) => void;
}) {
  return (
    <fieldset className="carte">
      <legend>{titre}</legend>
      <div className={options.length === 2 ? 'deux' : 'choix'}>
        {options.map(([v, libelle]) => (
          <button key={v} type="button" aria-pressed={v === valeur} onClick={() => choisir(v)}>{libelle}</button>
        ))}
      </div>
    </fieldset>
  );
}

/** Source de la voix, vitesse et téléchargement : propres au téléphone, hors sauvegarde. */
function ReglageVoix() {
  const moteur = useSyncExternalStore(suivreAudio, moteurChoisi);
  const pret = useSyncExternalStore(suivreAudio, audioPret);
  const [progres, setProgres] = useState<string>();
  const [vitesse, setVitesse] = useState(vitesseChoisie);

  async function telecharger() {
    setProgres('Téléchargement…');
    const { faits, total } = await telechargerVoix(moteur, (f, t) => setProgres(`${f} / ${t} fichiers`));
    setProgres(
      total && faits === total
        ? `Terminé : ${total} fichiers disponibles hors ligne.`
        : `${faits} / ${total} fichiers téléchargés. Réessaie avec du réseau.`,
    );
  }

  return (
    <fieldset className="carte liste">
      <legend>Voix anglaise</legend>
      <div className="choix" role="group" aria-label="Source de la voix">
        {MOTEURS.map(([valeur, libelle]) => (
          <button key={valeur} type="button" aria-pressed={valeur === moteur} onClick={() => { memoriserMoteur(valeur); setProgres(undefined); }}>
            {libelle}
          </button>
        ))}
      </div>
      {moteur === 'telephone' ? (
        <VoixDuTelephone />
      ) : (
        <>
          <p className="discret">
            {pret
              ? 'Voix enregistrée, la même sur tous les téléphones. Elle marche hors ligne pour les mots déjà écoutés ou téléchargés.'
              : "Cette voix n'est pas disponible pour l'instant : la voix du téléphone prend le relais."}
          </p>
          <button type="button" disabled={!pret} onClick={() => void telecharger()}>Télécharger pour le hors ligne</button>
          {progres && <p className="discret" role="status">{progres}</p>}
        </>
      )}
      <div className="choix" role="group" aria-label="Vitesse">
        {VITESSES.map(([valeur, libelle]) => (
          <button key={valeur} type="button" aria-pressed={valeur === vitesse} onClick={() => { setVitesse(valeur); memoriserVitesse(valeur); }}>
            {libelle}
          </button>
        ))}
      </div>
      <button type="button" onClick={() => lire('My mother is a nurse.')}>🔊 Écouter un exemple</button>
    </fieldset>
  );
}

/** Choix de la voix installée sur le téléphone. */
function VoixDuTelephone() {
  // Les voix arrivent parfois après le chargement : on suit leur liste par une clé stable.
  const cle = useSyncExternalStore(suivreVoix, () => voixAnglaises().map((v) => v.voiceURI).join('|'));
  const [choix, setChoix] = useState(() => voixAnglaise()?.voiceURI ?? '');
  const voix = cle ? voixAnglaises() : [];

  if (!voix.length) {
    return <p className="discret">Aucune voix anglaise sur ce téléphone. Installe-en une dans les réglages de synthèse vocale.</p>;
  }
  return (
    <>
      <label htmlFor="voix">Voix du téléphone</label>
      <select
        id="voix"
        value={voix.some((v) => v.voiceURI === choix) ? choix : voix[0]!.voiceURI}
        onChange={(e) => { setChoix(e.target.value); memoriserVoix(e.target.value); }}
      >
        {voix.map((v) => (
          <option key={v.voiceURI} value={v.voiceURI}>
            {v.name} ({v.lang}{v.localService ? '' : ', en ligne'})
          </option>
        ))}
      </select>
    </>
  );
}

/** Bruitages et vibration : propres au téléphone, comme la voix. */
function ReglageSons() {
  const [sons, setSons] = useState<'oui' | 'non'>(sonsActifs() ? 'oui' : 'non');
  const [vibration, setVibration] = useState<'oui' | 'non'>(vibrationActive() ? 'oui' : 'non');
  return (
    <>
      <Choix
        titre="Bruitages" valeur={sons}
        options={[['oui', 'Activés'], ['non', 'Coupés']]}
        choisir={(v) => { setSons(v); memoriserSons(v); jouer('juste'); }}
      />
      <Choix
        titre="Vibration sur les réponses" valeur={vibration}
        options={[['oui', 'Activée'], ['non', 'Coupée']]}
        choisir={(v) => { setVibration(v); memoriserVibration(v); if (v === 'oui') navigator.vibrate?.(30); }}
      />
    </>
  );
}

export function Reglages() {
  const lignes = useLiveQuery(() => base.reglages.toArray());
  const lire = (cle: string) => lignes?.find((l) => l.cle === cle)?.valeur;
  const theme = lignes ? lireChoix(lire('theme')) : choixEnregistre();

  return (
    <div className="liste">
      <Choix
        titre="Thème" valeur={theme}
        options={[['systeme', 'Système'], ['clair', 'Clair'], ['sombre', 'Sombre']]}
        choisir={(v) => { memoriserTheme(v); void ecrireReglage(base, 'theme', v); }}
      />
      <Choix
        titre="Chrono pendant les questions" valeur={lire('chrono') === 'non' ? 'non' : 'oui'}
        options={[['oui', 'Activé'], ['non', 'Désactivé']]}
        choisir={(v) => void ecrireReglage(base, 'chrono', v)}
      />
      <Choix
        titre="La semaine commence le" valeur={lire('debutSemaine') === 'dimanche' ? 'dimanche' : 'lundi'}
        options={[['lundi', 'Lundi'], ['dimanche', 'Dimanche']]}
        choisir={(v) => void ecrireReglage(base, 'debutSemaine', v)}
      />
      <ReglageObjectif />
      <ReglageVoix />
      <ReglageSons />
    </div>
  );
}
