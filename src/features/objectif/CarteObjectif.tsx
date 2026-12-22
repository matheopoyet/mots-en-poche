import { minutesRestantes, semaineEnCours } from '../../lib/objectif';
import { useObjectif } from './useObjectif';

const INITIALES = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const NOMS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const rangDuJour = (jour: string) => new Date(`${jour}T12:00:00`).getDay();

/** Objectif du jour et les 7 jours de la semaine : un point plein quand l'objectif est atteint. */
export function CarteObjectif() {
  const o = useObjectif();
  if (!o) return null;
  const semaine = semaineEnCours(o.secondes, o.aujourdhui, o.debut, o.minutes);
  const fait = o.secondes[o.aujourdhui] ?? 0;
  const reste = minutesRestantes(fait, o.minutes);
  const part = Math.min(100, (fait / (o.minutes * 60)) * 100);
  const joursAtteints = semaine.filter((j) => j.atteint).length;

  return (
    <section className="carte objectif" aria-label="Objectif du jour">
      <div className="objectif-tete">
        <strong>{reste === 0 ? 'Objectif du jour atteint 🎉' : `Encore ${reste} min aujourd'hui`}</strong>
        <span className="discret">{Math.min(o.minutes, Math.floor(fait / 60))} / {o.minutes} min</span>
      </div>
      <div className="objectif-barre" role="progressbar" aria-valuemin={0} aria-valuemax={o.minutes} aria-valuenow={Math.min(o.minutes, Math.floor(fait / 60))} aria-label="Minutes étudiées aujourd'hui">
        <i style={{ width: `${part}%` }} />
      </div>
      <ol className="objectif-semaine" aria-label={`Cette semaine : ${joursAtteints} jour${joursAtteints > 1 ? 's' : ''} sur 7`}>
        {semaine.map((j) => (
          <li key={j.jour} className={`${j.atteint ? 'atteint' : ''}${j.aujourdhui ? ' aujourdhui' : ''}`}>
            <span className="point" role="img" aria-label={`${NOMS[rangDuJour(j.jour)]} : ${j.atteint ? 'objectif atteint' : `${Math.floor(j.secondes / 60)} min`}`}>
              {j.atteint ? '✓' : ''}
            </span>
            <span className="discret" aria-hidden="true">{INITIALES[rangDuJour(j.jour)]}</span>
          </li>
        ))}
      </ol>
    </section>
  );
}
