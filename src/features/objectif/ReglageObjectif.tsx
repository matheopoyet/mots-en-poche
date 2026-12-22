import { base } from '../../db/schema';
import { ecrireReglage } from '../../db/reglages';
import { telecharger } from '../../lib/telechargement';
import { fabriquerIcs, OBJECTIFS } from '../../lib/objectif';
import { useObjectif } from './useObjectif';

/** Durée de l'objectif quotidien et rappel de chaque jour, via un événement du calendrier du téléphone. */
export function ReglageObjectif() {
  const o = useObjectif();
  if (!o) return null;

  const rappel = () =>
    telecharger(
      'mots-en-poche-rappel.ics',
      fabriquerIcs({ heure: o.heure, minutes: o.minutes, lien: location.origin + location.pathname, maintenant: new Date() }),
      'text/calendar',
    );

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
      <button type="button" onClick={rappel}>🔔 Ajouter le rappel quotidien au calendrier</button>
      <p className="discret">
        Le téléphone sonne chaque jour à cette heure grâce à une alarme de ton calendrier. Si tu changes l'heure ou la durée, ajoute le rappel de nouveau : il remplace l'ancien.
      </p>
    </fieldset>
  );
}
