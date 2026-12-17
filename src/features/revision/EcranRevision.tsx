import { useEffect, useRef, useState } from 'react';
import { BoutonEcouter } from '../../app/BoutonEcouter';
import { base } from '../../db/schema';
import type { Flashcard } from '../../db/types';
import { jourDe } from '../../lib/dates';
import { MOTS, THEMES } from '../catalogue/mots';
import { evaluer, selectionner } from './revision';

export function EcranRevision({ themeId }: { themeId?: string }) {
  const [cartes, setCartes] = useState<Flashcard[]>();
  const [rang, setRang] = useState(0);
  const [retournee, setRetournee] = useState(false);
  const [sues, setSues] = useState(0);
  const titre = useRef<HTMLHeadingElement>(null);
  const envoi = useRef(false);
  const theme = THEMES.find((t) => t.id === themeId);

  // La liste est figée au début : noter une carte ne doit pas la faire bouger.
  useEffect(() => {
    const duTheme = themeId ? new Set(MOTS.filter((m) => m.themeId === themeId).map((m) => m.id)) : undefined;
    void base.flashcards.toArray().then((toutes) => setCartes(selectionner(toutes, jourDe(new Date()), duTheme)));
  }, [themeId]);
  useEffect(() => titre.current?.focus(), [rang, cartes]);

  if (!cartes) return <p>Chargement…</p>;
  const carte = cartes[rang];
  const mot = carte && MOTS.find((m) => m.id === carte.motId);

  async function repondre(su: boolean) {
    if (envoi.current) return;
    envoi.current = true;
    await evaluer(base, carte!.id, su, jourDe(new Date()));
    setSues((n) => n + (su ? 1 : 0));
    setRetournee(false);
    setRang((n) => n + 1);
    envoi.current = false;
  }

  return (
    <div className="liste">
      <a className="retour" href={theme ? '#/historique' : '#/lecons'}>← {theme ? 'Historique' : 'Leçons'}</a>
      <h1 ref={titre} tabIndex={-1}>{theme ? `Réviser : ${theme.nom}` : 'Réviser les flashcards'}</h1>
      {!mot ? (
        <p className="carte">
          {cartes.length
            ? `Révision terminée : ${sues} sur ${cartes.length} connus.`
            : 'Aucune carte à revoir. Les mots arrivent ici quand tu joues un niveau.'}
        </p>
      ) : (
        <>
          <p className="discret">Carte {rang + 1} sur {cartes.length}</p>
          <div className="carte flashcard" aria-live="polite">
            <strong lang="en">{mot.anglais}</strong>
            {retournee && (
              <>
                <span>{mot.francais}</span>
                <span className="discret" lang="en">{mot.exemple}</span>
              </>
            )}
          </div>
          <BoutonEcouter texte={mot.anglais} libelle="Écouter le mot" />
          {retournee ? (
            <div className="deux">
              <button type="button" onClick={() => void repondre(false)}>À revoir</button>
              <button type="button" className="principal" onClick={() => void repondre(true)}>Je savais</button>
            </div>
          ) : (
            <button type="button" className="principal" onClick={() => setRetournee(true)}>Retourner la carte</button>
          )}
        </>
      )}
    </div>
  );
}
