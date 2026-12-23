import { useEffect, useSyncExternalStore } from 'react';
import { COURS } from '../features/catalogue/cours';
import { NIVEAUX } from '../features/catalogue/niveaux';
import { EcranHistorique } from '../features/historique/EcranHistorique';
import { EcranCours } from '../features/lecons/EcranCours';
import { EcranLecons } from '../features/lecons/EcranLecons';
import { EcranPratique } from '../features/lecons/EcranPratique';
import { EcranCarteNiveaux } from '../features/niveaux/EcranCarteNiveaux';
import { EcranPartie } from '../features/niveaux/EcranPartie';
import { EcranVocabulaire } from '../features/niveaux/EcranVocabulaire';
import { EcranProfil } from '../features/profil/EcranProfil';
import { EcranRevision } from '../features/revision/EcranRevision';
import { EcranSeries } from '../features/revision/EcranSeries';
import { MOTS } from '../features/catalogue/mots';
import { EcranDetailMot } from '../features/historique/EcranDetailMot';
import { lireRoute, ONGLETS, type NomOnglet } from './route';
import { AlerteRecompenses } from './AlerteRecompenses';

const ECRANS: Record<NomOnglet, () => React.JSX.Element> = {
  niveaux: EcranCarteNiveaux,
  lecons: EcranLecons,
  historique: EcranHistorique,
  profil: EcranProfil,
};

function abonnerHash(prevenir: () => void) {
  addEventListener('hashchange', prevenir);
  return () => removeEventListener('hashchange', prevenir);
}

export function App() {
  const hash = useSyncExternalStore(abonnerHash, () => location.hash);
  const { nom, parametre, action } = lireRoute(hash);
  const Ecran = ECRANS[nom];
  const mot = nom === 'historique' ? MOTS.find((m) => m.id === decodeURIComponent(parametre ?? '')) : undefined;
  const niveau = nom === 'niveaux' ? NIVEAUX.find((n) => String(n.numero) === parametre) : undefined;
  const cours = nom === 'lecons' ? COURS.find((c) => c.id === parametre) : undefined;

  useEffect(() => {
    document.title = `${ONGLETS.find((o) => o.nom === nom)!.titre} · Mots en poche`;
    scrollTo(0, 0);
  }, [nom, parametre, action]);

  return (
    <>
      <main>
        {mot ? <EcranDetailMot mot={mot} /> : nom === 'lecons' && parametre === 'revision' ? (action ? <EcranRevision key={action} cible={action} /> : <EcranSeries />) : niveau && action === 'jouer' ? <EcranPartie key={niveau.numero} niveau={niveau} /> : niveau ? <EcranVocabulaire niveau={niveau} /> : cours && action === 'pratique' ? <EcranPratique key={cours.id} cours={cours} /> : cours ? <EcranCours key={cours.id} cours={cours} /> : <Ecran />}
      </main>
      <AlerteRecompenses />
      <nav aria-label="Navigation principale">
        {ONGLETS.map((o) => (
          <a key={o.nom} href={`#/${o.nom}`} aria-current={o.nom === nom ? 'page' : undefined}>
            {o.titre}
          </a>
        ))}
      </nav>
    </>
  );
}
