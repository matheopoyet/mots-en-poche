import { useEffect, useRef, useState } from 'react';

/** Décompte d'une question. En pause tant que la feuille de la règle est ouverte. */
export function Chrono({ secondes, pause, fini }: { secondes: number; pause: boolean; fini: () => void }) {
  const [reste, setReste] = useState(secondes);
  const action = useRef(fini);
  action.current = fini;

  useEffect(() => {
    if (pause) return;
    if (reste <= 0) {
      action.current();
      return;
    }
    const minuteur = setTimeout(() => setReste((r) => r - 1), 1000);
    return () => clearTimeout(minuteur);
  }, [reste, pause]);

  return (
    <p className="discret" role="timer">
      Temps restant : {reste} s
    </p>
  );
}
