import { useEffect, useMemo, useRef, useState } from 'react';
import { BoutonEcouter } from '../../app/BoutonEcouter';
import { jouer } from '../../app/sons';
import { base } from '../../db/schema';
import type { Flashcard } from '../../db/types';
import { jourDe } from '../../lib/dates';
import { MOTS, THEMES } from '../catalogue/mots';
import { NIVEAUX } from '../catalogue/niveaux';
import { choisirFormat, propositions, verifierSaisie, type Verdict } from './question';
import { evaluer, selectionner } from './revision';
import { dans, ecartJours } from './series';

const MOTS_PAR_ID = new Map(MOTS.map((m) => [m.id, m]));

/** Ce qu'on révise : les mots à revoir, une série (un niveau) ou tout un chapitre. */
function lireCible(cible: string) {
  if (cible === 'a-revoir') return { titre: 'Réviser les mots à revoir', mots: undefined };
  const serie = /^serie-(\d+)$/.exec(cible);
  const niveau = serie && NIVEAUX.find((n) => n.numero === Number(serie[1]));
  if (niveau) {
    const theme = THEMES.find((t) => t.id === niveau.themeId);
    return { titre: `Réviser : ${theme?.nom ?? ''}, niveau ${niveau.numero}`, mots: new Set(niveau.motIds) };
  }
  const theme = THEMES.find((t) => t.id === cible);
  return theme
    ? { titre: `Réviser : ${theme.nom}`, mots: new Set(MOTS.filter((m) => m.themeId === theme.id).map((m) => m.id)) }
    : { titre: 'Réviser', mots: new Set<string>() };
}

interface Passage {
  id: string;
  /** Mot déjà raté dans la séance : on le redemande sans changer le calendrier. */
  reprise: boolean;
}

interface Reponse {
  juste: boolean;
  ecrit: boolean;
  saisie?: string;
  verdict?: Verdict;
}

export function EcranRevision({ cible }: { cible: string }) {
  const { titre: nom, mots: motsCibles } = useMemo(() => lireCible(cible), [cible]);
  const [cartes, setCartes] = useState<Map<string, Flashcard>>();
  const [file, setFile] = useState<Passage[]>([]);
  const [rang, setRang] = useState(0);
  const [reponse, setReponse] = useState<Reponse>();
  const [saisie, setSaisie] = useState('');
  const [premieres, setPremieres] = useState<Map<string, boolean>>(new Map());
  const [prochaine, setProchaine] = useState<string>();
  const [sansEcrire, setSansEcrire] = useState(() => localStorage.getItem('sansEcrire') === '1');
  const titre = useRef<HTMLHeadingElement>(null);
  const dernierPasse = useRef(-1);
  const [nonEnregistre, setNonEnregistre] = useState(false);

  // La liste est figée au début : noter une carte ne doit pas la faire bouger.
  useEffect(() => {
    void base.flashcards.toArray().then((toutes) => {
      const choisies = selectionner(toutes, jourDe(new Date()), motsCibles);
      setCartes(new Map(choisies.map((c) => [c.id, c])));
      setFile(choisies.map((c) => ({ id: c.id, reprise: false })));
    });
  }, [motsCibles]);
  useEffect(() => titre.current?.focus(), [rang, cartes]);

  const passage = file[rang];
  const carte = passage && cartes?.get(passage.id);
  const mot = carte && MOTS_PAR_ID.get(carte.motId);
  const format = carte ? choisirFormat(carte.palier, sansEcrire) : 'choix';
  const options = useMemo(
    () => (mot && format === 'choix' ? propositions(mot, MOTS, sansEcrire ? 6 : 4) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mot?.id, rang, format, sansEcrire],
  );

  // À la fin, on lit la prochaine date conseillée pour ces mots.
  const fini = !!cartes && cartes.size > 0 && !passage;
  useEffect(() => {
    if (!fini || !cartes) return;
    const ids = new Set([...cartes.values()].map((c) => c.id));
    void base.flashcards.toArray().then((toutes) => {
      const demain = toutes.filter((c) => ids.has(c.id)).map((c) => c.prochaineRevision).sort();
      setProchaine(demain[0]);
    });
  }, [fini, cartes]);

  function changerMode(valeur: boolean) {
    setSansEcrire(valeur);
    localStorage.setItem('sansEcrire', valeur ? '1' : '0');
  }

  function repondreChoix(choix: string) {
    if (!mot || reponse) return;
    jouer(choix === mot.anglais ? 'juste' : 'faux');
    setReponse({ juste: choix === mot.anglais, ecrit: false, saisie: choix });
  }

  function validerSaisie(e: React.FormEvent) {
    e.preventDefault();
    if (!mot || reponse || !saisie.trim()) return;
    const verdict = verifierSaisie(saisie, mot);
    jouer(verdict === 'fausse' ? 'faux' : 'juste');
    setReponse({ juste: verdict !== 'fausse', ecrit: true, saisie, verdict });
  }

  // La carte suivante s'affiche tout de suite : si le téléphone tarde ou échoue à enregistrer,
  // la séance ne doit pas rester bloquée sur « Suivant ».
  function suivant() {
    if (dernierPasse.current === rang || !reponse || !passage || !carte) return; // évite un double toucher
    dernierPasse.current = rang;
    if (!passage.reprise) {
      evaluer(base, carte.id, reponse.juste, jourDe(new Date()), reponse.ecrit).catch(() => setNonEnregistre(true));
      setPremieres((p) => new Map(p).set(carte.id, reponse.juste));
    }
    if (!reponse.juste) {
      // Un mot raté revient quelques cartes plus loin, jusqu'à ce qu'il soit retrouvé une fois.
      setFile((f) => {
        const suite = [...f];
        suite.splice(Math.min(rang + 4, suite.length), 0, { id: carte.id, reprise: true });
        return suite;
      });
    }
    setReponse(undefined);
    setSaisie('');
    setRang((n) => n + 1);
    // Un mot raté est remis dans la file : la séance ne finit que sur une bonne réponse.
    if (reponse.juste && rang === file.length - 1) jouer('reussi');
  }

  if (!cartes) return <p>Chargement…</p>;
  const reussies = [...premieres.values()].filter(Boolean).length;
  const ratees = [...premieres].filter(([, ok]) => !ok).map(([id]) => MOTS_PAR_ID.get(cartes.get(id)!.motId)!);

  return (
    <div className="liste">
      <a className="retour" href="#/lecons/revision">← Réviser</a>
      <h1 ref={titre} tabIndex={-1}>{nom}</h1>
      {nonEnregistre && (
        <p className="carte faux" role="alert">
          Une réponse n'a pas pu être enregistrée sur ce téléphone. Ferme puis rouvre l'app.
        </p>
      )}
      {!mot ? (
        cartes.size === 0 ? (
          <p className="carte">
            {cible === 'a-revoir'
              ? "Rien à revoir pour l'instant. Reviens demain, ou refais une série à ton rythme."
              : 'Aucune carte ici. Les mots arrivent quand tu joues le niveau.'}
          </p>
        ) : (
          <div className="carte liste" role="status">
            <strong>
              {reussies} mot{reussies > 1 ? 's' : ''} sur {premieres.size} du premier coup
              {reussies === premieres.size ? ' : série parfaite 🎉' : ''}
            </strong>
            {ratees.length > 0 && (
              <p className="discret">À retravailler : {ratees.map((m) => m.anglais).join(', ')}. Ils reviennent demain.</p>
            )}
            {prochaine && (
              <p className="discret">
                Prochain rappel conseillé : {dans(ecartJours(jourDe(new Date()), prochaine))}.
              </p>
            )}
            <a className="bouton principal" href="#/lecons/revision">Retour aux séries</a>
          </div>
        )
      ) : (
        <>
          <p className="discret">
            Carte {Math.min(rang + 1, file.length)} sur {file.length}{passage?.reprise ? ' · à retrouver' : ''}
          </p>
          <div className="carte flashcard" aria-live="polite">
            <span className="discret">Comment dit-on en anglais ?</span>
            <strong>{mot.francais}</strong>
          </div>

          {format === 'choix' ? (
            <div className="liste" role="group" aria-label="Propositions">
              {options.map((o) => (
                <button
                  key={o}
                  type="button"
                  lang="en"
                  disabled={!!reponse}
                  className={reponse ? (o === mot.anglais ? 'juste' : o === reponse.saisie ? 'faux' : undefined) : undefined}
                  onClick={() => repondreChoix(o)}
                >
                  {o}
                </button>
              ))}
            </div>
          ) : (
            <form className="liste" onSubmit={validerSaisie}>
              <label htmlFor="reponse-ecrite">Écris le mot en anglais</label>
              <input
                id="reponse-ecrite" lang="en" autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}
                value={saisie} disabled={!!reponse} onChange={(e) => setSaisie(e.target.value)}
              />
              {!reponse && (
                <>
                  <button type="submit" className="principal">Valider</button>
                  <button type="button" onClick={() => changerMode(true)}>Je ne peux pas écrire maintenant</button>
                </>
              )}
            </form>
          )}

          {reponse && (
            <div className={`carte liste ${reponse.juste ? "juste" : "faux"}`} role="status">
              <strong>
                {reponse.juste ? (reponse.verdict === 'presque' ? 'Presque : une faute de frappe' : 'Bonne réponse') : 'Raté'}
              </strong>
              <p>
                <span lang="en"><strong>{mot.anglais}</strong></span> : {mot.francais}
              </p>
              <p className="discret" lang="en">{mot.exemple}</p>
              <BoutonEcouter texte={mot.anglais} libelle="Écouter le mot" />
              {!reponse.juste && reponse.ecrit && !passage?.reprise && (
                <button type="button" onClick={() => setReponse({ ...reponse, juste: true, verdict: 'presque' })}>
                  Je connaissais le mot : j'ai mal tapé
                </button>
              )}
              <button type="button" className="principal" onClick={suivant}>Suivant</button>
            </div>
          )}

          <label className="interrupteur">
            <input type="checkbox" checked={sansEcrire} onChange={(e) => changerMode(e.target.checked)} />
            Mode sans écrire (choix multiples uniquement)
          </label>
          {sansEcrire && (
            <p className="discret">
              Sans écrire, un mot ne peut pas être « maîtrisé » : il faudra l'écrire une fois pour confirmer.
            </p>
          )}
        </>
      )}
    </div>
  );
}
