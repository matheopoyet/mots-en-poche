import { useEffect, useRef, useState } from 'react';
import { BoutonEcouter } from '../../app/BoutonEcouter';
import { jouer } from '../../app/sons';
import { ecrireReglage, lireReglage } from '../../db/reglages';
import { base } from '../../db/schema';
import type { Cours } from '../../db/types';
import { jourDe } from '../../lib/dates';
import { dans, ecartJours } from '../revision/series';
import { NIVEAUX } from '../catalogue/niveaux';
import { composerSeance, type Question } from './seance';
import { cleSuivi, noterRegle, type SuiviRegle } from './suivi';

interface Passage {
  question: Question;
  reprise: boolean;
}

/** Enregistre le résultat de la série : seules les premières réponses comptent. */
async function enregistrer(coursId: string, fautes: number): Promise<SuiviRegle> {
  const avant = await lireReglage(base, cleSuivi(coursId));
  const suivi = noterRegle(avant ? (JSON.parse(avant) as SuiviRegle) : undefined, fautes, jourDe(new Date()));
  await ecrireReglage(base, cleSuivi(coursId), JSON.stringify(suivi));
  return suivi;
}

export function EcranPratique({ cours }: { cours: Cours }) {
  const [file, setFile] = useState<Passage[]>(() => composerSeance(cours.id, NIVEAUX).map((question) => ({ question, reprise: false })));
  const [rang, setRang] = useState(0);
  const [reponse, setReponse] = useState<{ juste: boolean; donnee: string }>();
  const [choisis, setChoisis] = useState<number[]>([]);
  const [fautes, setFautes] = useState(0);
  const [resultat, setResultat] = useState<SuiviRegle | 'echec'>();
  const titre = useRef<HTMLHeadingElement>(null);
  const passe = useRef(-1);
  useEffect(() => titre.current?.focus(), [rang]);

  const passage = file[rang];
  const total = file.filter((p) => !p.reprise).length;

  function repondre(donnee: string) {
    if (!passage || reponse) return;
    const q = passage.question;
    const juste = donnee === (q.type === 'trou' ? q.reponse : q.anglais);
    jouer(juste ? 'juste' : 'faux');
    setReponse({ juste, donnee });
    if (!juste && !passage.reprise) setFautes((n) => n + 1);
  }

  function suivant() {
    if (passe.current === rang || !reponse || !passage) return; // évite un double toucher
    passe.current = rang;
    // Une phrase ratée revient à la fin, jusqu'à être réussie une fois.
    if (!reponse.juste) setFile((f) => [...f, { question: passage.question, reprise: true }]);
    else if (rang === file.length - 1) {
      jouer('reussi');
      enregistrer(cours.id, fautes).then(setResultat, () => setResultat('echec'));
    }
    setReponse(undefined);
    setChoisis([]);
    setRang((n) => n + 1);
  }

  const q = passage?.question;
  const correcte = q && (q.type === 'trou' ? q.phrase.replace('____', q.reponse) : q.anglais);

  return (
    <div className="liste">
      <a className="retour" href={`#/lecons/${cours.id}`}>← La leçon</a>
      <h1 ref={titre} tabIndex={-1}>{cours.titre}</h1>
      {!q ? (
        <div className="carte liste" role="status">
          <p><strong>{total - fautes} phrase{total - fautes > 1 ? 's' : ''} sur {total} du premier coup</strong></p>
          {resultat === 'echec' && <p>Le résultat n'a pas pu être enregistré sur ce téléphone.</p>}
          {resultat && resultat !== 'echec' && (
            <p>Cette règle te sera reconseillée {dans(ecartJours(jourDe(new Date()), resultat.prochaine))}.</p>
          )}
          <a className="bouton principal" href="#/lecons">Retour aux leçons</a>
        </div>
      ) : (
        <>
          <p className="discret">Phrase {rang + 1} sur {file.length}{passage.reprise ? ' · à retrouver' : ''}</p>
          <div className="carte flashcard" key={rang}>
            {q.type === 'trou' ? (
              <>
                <span className="discret">Complète la phrase</span>
                <p className="phrase" lang="en">{q.phrase}</p>
              </>
            ) : (
              <>
                <span className="discret">Construis la phrase. Attention, il y a des mots en trop.</span>
                <p className="phrase">{q.francais}</p>
              </>
            )}
          </div>
          {q.type === 'trou' ? (
            <div className="liste" aria-label="Propositions">
              {q.choix.map((c) => (
                <button
                  key={c}
                  type="button"
                  lang="en"
                  disabled={!!reponse}
                  className={reponse && c === q.reponse ? 'juste' : reponse && c === reponse.donnee ? 'faux' : undefined}
                  onClick={() => repondre(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          ) : (
            <>
              <div className="etiquettes reponse" aria-label="Ta phrase" lang="en">
                {choisis.map((i) => (
                  <button key={i} type="button" disabled={!!reponse} onClick={() => setChoisis((c) => c.filter((x) => x !== i))}>
                    {q.mots[i]}
                  </button>
                ))}
              </div>
              <div className="etiquettes" aria-label="Mots disponibles" lang="en">
                {q.mots.map((mot, i) => (
                  <button key={i} type="button" disabled={!!reponse || choisis.includes(i)} onClick={() => setChoisis((c) => [...c, i])}>
                    {mot}
                  </button>
                ))}
              </div>
              {!reponse && (
                <button
                  type="button"
                  className="principal"
                  disabled={choisis.length === 0}
                  onClick={() => repondre(choisis.map((i) => q.mots[i]).join(' '))}
                >
                  Vérifier
                </button>
              )}
            </>
          )}
          {reponse && correcte && (
            <div className={`carte liste ${reponse.juste ? 'juste' : 'faux'}`} role="status">
              <strong>{reponse.juste ? 'Bonne réponse' : 'Raté'}</strong>
              <p lang="en">{correcte}</p>
              <p className="discret">{cours.type === 'CoursGrammaire' ? cours.regle : cours.contenu}</p>
              <BoutonEcouter texte={correcte} libelle="Écouter la phrase" />
              <button type="button" className="principal" onClick={suivant}>Suivant</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
