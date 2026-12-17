import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';

/** Feuille modale : <dialog> gère Échap et enferme le focus, qu'on rend ensuite au bouton d'origine. */
export function Feuille({ titre, fermer, children }: { titre: string; fermer: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [origine] = useState(() => document.activeElement as HTMLElement | null);
  useLayoutEffect(() => {
    const dialogue = ref.current!;
    dialogue.showModal();
    return () => {
      dialogue.close();
      origine?.focus();
    };
  }, [origine]);

  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={(e) => { e.preventDefault(); fermer(); }}>
      <h2 id={id}>{titre}</h2>
      {children}
      <button type="button" className="principal" onClick={fermer}>Fermer</button>
    </dialog>
  );
}
