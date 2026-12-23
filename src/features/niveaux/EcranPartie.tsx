import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Feuille } from '../../app/Feuille';
import { jouer } from '../../app/sons';
import { base } from '../../db/schema';
import type { Exercice, Niveau, Partie } from '../../db/types';
import { jourDe } from '../../lib/dates';
import { dureeQuestion } from '../../lib/regles';
import { COURS } from '../catalogue/cours';
import { NIVEAUX } from '../catalogue/niveaux';
import { ContenuCours } from '../lecons/ContenuCours';
import { enregistrerReponse, lancerDefi } from './actions';
import { Chrono } from './Chrono';
import { EcranResultat } from './EcranResultat';
import { correction, etapeDe, exerciceCourant, type Etape } from './partie';
import { Question } from './Question';

interface Retour {
  exercice: Exercice;
  correcte: boolean;
  expire: boolean;
  vies: number;
  reussie: boolean;
  etapeSuivante: Etape;
}

export function EcranPartie({ niveau }: { niveau: Niveau }) {
  // La dernière partie de ce niveau : en cours, ou celle qui vient de se terminer.
  const partie = useLiveQuery(async () => {
    const liste = await base.parties.where('niveau').equals(niveau.numero).sortBy('updatedAt');
    return liste.find((p) => !p.finie) ?? liste.at(-1) ?? null;
  }, [niveau.numero]);
  const chrono = useLiveQuery(async () => (await base.reglages.get('chrono'))?.valeur !== 'non');
  const [retour, setRetour] = useState<Retour>();
  const [regle, setRegle] = useState(false);
  const envoi = useRef(false);

  if (partie === undefined) return <p>Chargement…</p>;
  if (partie === null) {
    return (
      <Cadre titre="Aucune partie" niveau={niveau}>
        <p>Commence par le vocabulaire du niveau.</p>
      </Cadre>
    );
  }

  async function repondre(p: Partie, exercice: Exercice, valeur: string) {
    if (envoi.current) return; // évite un double envoi par double toucher
    envoi.current = true;
    try {
      const apres = await enregistrerReponse(base, niveau, p.id, valeur);
      const correcte = apres.reponses.at(-1)!.correcte;
      jouer(correcte ? 'juste' : 'faux');
      setRetour({ exercice, expire: valeur === '', correcte, vies: apres.viesRestantes, reussie: !!apres.reussie, etapeSuivante: etapeDe(apres, niveau) });
    } finally {
      envoi.current = false;
    }
  }

  if (retour) {
    return (
      <Cadre key="retour" titre={retour.correcte ? 'Bonne réponse' : retour.expire ? 'Temps écoulé' : 'Raté'} niveau={niveau}>
        <div className={`carte ${retour.correcte ? 'juste' : 'faux'}`}>
          {!retour.correcte && <p>Il fallait répondre : <strong>{correction(retour.exercice)}</strong></p>}
          <p>{retour.vies} {retour.vies > 1 ? 'vies restantes' : 'vie restante'}</p>
        </div>
        <button
          type="button"
          className="principal"
          onClick={() => {
            if (retour.etapeSuivante === 'terminee') jouer(retour.reussie ? 'reussi' : 'perdu');
            setRetour(undefined);
          }}
        >
          {retour.etapeSuivante === 'terminee' ? 'Voir le résultat' : 'Continuer'}
        </button>
      </Cadre>
    );
  }

  const etape = etapeDe(partie, niveau);
  if (etape === 'terminee') return <EcranResultat niveaux={NIVEAUX} niveau={niveau} partie={partie} aujourdhui={jourDe(new Date())} />;

  if (etape === 'annonceDefi') {
    return (
      <Cadre key="annonce" titre="Défi de fin de niveau" niveau={niveau}>
        <p className="carte">
          {niveau.defi.exerciceIds.length} questions. Il faut {niveau.defi.scoreMinimum} % de bonnes réponses pour réussir le niveau.
          Aucune vie n'est retirée.
        </p>
        <button type="button" className="principal" onClick={() => void lancerDefi(base, partie.id)}>Lancer le défi</button>
      </Cadre>
    );
  }

  const { exercice, rang, total } = exerciceCourant(partie, niveau)!;
  const cours = COURS.find((c) => c.id === exercice.coursId);
  const cle = `${etape}-${exercice.id}`;
  return (
    <Cadre key={cle} titre={exercice.consigne} langue={exercice.coursId ? 'en' : undefined} niveau={niveau}>
      <p className="discret">
        {etape === 'defi' ? 'Défi' : 'Exercice'} {rang} sur {total} · {partie.viesRestantes} {partie.viesRestantes > 1 ? 'vies' : 'vie'}
      </p>
      <progress value={rang - 1} max={total} aria-label="Avancement" />
      {chrono && (
        <Chrono
          secondes={dureeQuestion(etape === 'defi' ? niveau.defi.dureeChrono : niveau.dureeChrono, exercice.type)}
          pause={regle}
          fini={() => void repondre(partie, exercice, '')}
        />
      )}
      <Question exercice={exercice} graine={partie.id + cle} repondre={(v) => void repondre(partie, exercice, v)} />
      {cours && etape === 'exercices' && <button type="button" onClick={() => setRegle(true)}>Revoir la règle</button>}
      {cours && regle && (
        <Feuille titre={cours.titre} fermer={() => setRegle(false)}>
          {/* Sans les exemples : certains reprennent la phrase de la question. */}
          <ContenuCours cours={cours} sansExemples />
        </Feuille>
      )}
    </Cadre>
  );
}

/** Le titre reçoit le focus à chaque nouvelle vue, pour le clavier et les lecteurs d'écran. */
function Cadre({ titre, langue, niveau, children }: { titre: string; langue?: string; niveau: Niveau; children: ReactNode }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div className="liste">
      <a className="retour" href={`#/niveaux/${niveau.numero}`}>← Quitter (la partie est gardée)</a>
      <h1 ref={ref} tabIndex={-1} lang={langue}>{titre}</h1>
      {children}
    </div>
  );
}
