import { useLiveQuery } from 'dexie-react-hooks';
import { choixEnregistre, memoriserTheme } from '../../app/theme';
import { ecrireReglage } from '../../db/reglages';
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
    </div>
  );
}
