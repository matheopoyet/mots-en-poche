import { useState, type FormEvent } from 'react';
import { useVoixAnglaise } from '../../app/BoutonEcouter';
import { lire } from '../../app/voix';
import type { Exercice } from '../../db/types';
import { melanger } from '../../lib/melange';
import { reponsePaires } from './partie';

interface Props<E = Exercice> {
  exercice: E;
  graine: string;
  repondre: (valeur: string) => void;
}

export function Question({ exercice, graine, repondre }: Props) {
  switch (exercice.type) {
    case 'QCM':
      return (
        <div className="liste">
          {melanger(exercice.choix, graine).map((c) => (
            <button key={c} type="button" onClick={() => repondre(c)}>{c}</button>
          ))}
        </div>
      );
    case 'AssociationPaires':
      return <Paires exercice={exercice} graine={graine} repondre={repondre} />;
    case 'ComprehensionOrale':
      return <Ecoute texte={exercice.transcription} repondre={repondre} />;
    default:
      return (
        <>
          {exercice.type === 'PhraseATrous' && <p className="carte phrase" lang="en">{exercice.phrase}</p>}
          {exercice.type === 'Traduction' && <p className="carte phrase">{exercice.texteSource}</p>}
          <Saisie repondre={repondre} />
        </>
      );
  }
}

function Saisie({ repondre }: { repondre: (valeur: string) => void }) {
  const [valeur, setValeur] = useState('');
  function envoyer(e: FormEvent) {
    e.preventDefault();
    if (valeur.trim()) repondre(valeur);
  }
  return (
    <form onSubmit={envoyer} className="liste">
      <label htmlFor="reponse">Ta réponse en anglais</label>
      <input
        id="reponse" lang="en" value={valeur} onChange={(e) => setValeur(e.target.value)}
        autoComplete="off" autoCorrect="off" autoCapitalize="none" spellCheck={false}
      />
      <button type="submit" className="principal" disabled={!valeur.trim()}>Valider</button>
    </form>
  );
}

function Ecoute({ texte, repondre }: { texte: string; repondre: (valeur: string) => void }) {
  const voix = useVoixAnglaise();
  return (
    <>
      {voix ? (
        <button type="button" onClick={() => lire(texte)}>🔊 Écouter la phrase</button>
      ) : (
        <p className="carte">
          Aucune voix anglaise sur cet appareil. Recopie la phrase : <span lang="en">{texte}</span>
        </p>
      )}
      <Saisie repondre={repondre} />
    </>
  );
}

function Paires({ exercice, graine, repondre }: Props<Extract<Exercice, { type: 'AssociationPaires' }>>) {
  const [choisi, setChoisi] = useState<string>();
  const [liens, setLiens] = useState<Record<string, string>>({});
  const anglais = exercice.paires.map(([a]) => a);
  const francais = melanger(exercice.paires.map(([, f]) => f), graine);
  const complet = anglais.every((a) => liens[a]);

  function associer(f: string) {
    if (!choisi) return;
    // Une traduction ne sert qu'une fois : la reprendre la libère.
    const reste = Object.fromEntries(Object.entries(liens).filter(([, v]) => v !== f));
    setLiens({ ...reste, [choisi]: f });
    setChoisi(undefined);
  }

  return (
    <>
      <p className="discret">Touche un mot anglais, puis sa traduction.</p>
      <div className="paires">
        <div className="liste" role="group" aria-label="Mots anglais">
          {anglais.map((a) => (
            <button key={a} type="button" aria-pressed={choisi === a} onClick={() => setChoisi(a)}>
              <span lang="en">{a}</span>
              {liens[a] && <small>→ {liens[a]}</small>}
            </button>
          ))}
        </div>
        <div className="liste" role="group" aria-label="Traductions">
          {francais.map((f) => (
            <button key={f} type="button" className={Object.values(liens).includes(f) ? 'pris' : ''} onClick={() => associer(f)}>
              {f}
            </button>
          ))}
        </div>
      </div>
      <button type="button" className="principal" disabled={!complet} onClick={() => repondre(reponsePaires(anglais.map((a) => [a, liens[a]!])))}>
        Valider
      </button>
    </>
  );
}
