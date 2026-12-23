// Composition d'une séance d'entraînement sur une règle : phrases à compléter, puis phrases à reconstruire.
import type { Niveau } from '../../db/types';
import { melanger } from '../../lib/melange';
import { PRATIQUE, type Trou } from '../catalogue/pratique';

export type Question =
  | { type: 'trou'; phrase: string; reponse: string; choix: string[] }
  | { type: 'ordre'; francais: string; anglais: string; mots: string[] };

export function composerSeance(coursId: string, niveaux: Niveau[], graine = String(Math.random())): Question[] {
  const desNiveaux: Trou[] = niveaux.flatMap((n) =>
    n.exercices.flatMap((e) =>
      e.coursId === coursId && e.type === 'QCM'
        ? [{ phrase: e.consigne, reponse: e.bonneReponse, autres: e.choix.filter((c) => c !== e.bonneReponse) }]
        : [],
    ),
  );
  const { trous = [], ordre = [] } = PRATIQUE.get(coursId) ?? {};
  const uniques = [...new Map([...desNiveaux, ...trous].map((t) => [t.phrase, t])).values()];
  return [
    ...melanger(uniques, graine).slice(0, 5).map((t): Question => ({
      type: 'trou', phrase: t.phrase, reponse: t.reponse, choix: melanger([t.reponse, ...t.autres], graine + t.phrase),
    })),
    ...melanger(ordre, graine).map((o): Question => {
      let melange = melanger([...o.anglais.split(' '), ...o.leurres], graine + o.anglais);
      // Sans les leurres, les mots ne doivent pas arriver déjà dans le bon ordre.
      if (melange.filter((m) => !o.leurres.includes(m)).join(' ') === o.anglais) melange = melange.reverse();
      return { type: 'ordre', francais: o.francais, anglais: o.anglais, mots: melange };
    }),
  ];
}
