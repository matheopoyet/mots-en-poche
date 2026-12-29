import { base } from '../../db/schema';
import { ecrireReglage } from '../../db/reglages';
import { telecharger } from '../../lib/telechargement';
import { fabriquerIcs, lienGoogleAgenda, OBJECTIFS } from '../../lib/objectif';
import { useObjectif } from './useObjectif';

/** Durée de l'objectif quotidien et rappel de chaque jour, via un événement du calendrier du téléphone. */
export function ReglageObjectif() {
  const o = useObjectif();
  if (!o) return null;

  const evenement = () => ({ heure: o.heure, minutes: o.minutes, lien: location.origin + location.pathname, maintenant: new Date() });
  const rappel = () => telecharger('mots-en-poche-rappel.ics', fabriquerIcs(evenement()), 'text/calendar');

  return (
    <fieldset className="carte liste">
      <legend>Objectif quotidien</legend>
      <div className="choix" role="group" aria-label="Minutes par jour">
        {OBJECTIFS.map((m) => (
          <button key={m} type="button" aria-pressed={m === o.minutes} onClick={() => void ecrireReglage(base, 'objectifMinutes', String(m))}>
            {m} min
          </button>
        ))}
      </div>
      <label htmlFor="heure-rappel">Heure du rappel</label>
      <input
        id="heure-rappel"
        type="time"
        value={o.heure}
        onChange={(e) => e.target.value && void ecrireReglage(base, 'heureRappel', e.target.value)}
      />
      <a className="bouton principal" href={lienGoogleAgenda(evenement())} target="_blank" rel="noreferrer">
        🔔 Ajouter à Google Agenda
      </a>
      <button type="button" onClick={rappel}>Autre agenda (iPhone) : fichier .ics</button>
      <p className="discret">
        L'appli n'envoie pas de notification elle-même : c'est ton agenda qui te prévient. Ajoute le rappel, puis touche « Enregistrer » dans l'agenda. Si tu changes l'heure ou la durée, ajoute-le de nouveau et supprime l'ancien dans Google Agenda.
      </p>
    </fieldset>
  );
}
