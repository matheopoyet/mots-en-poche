/** Mélange reproductible : la même graine redonne le même ordre après un rechargement. */
export function melanger<T>(liste: readonly T[], graine: string): T[] {
  let etat = 2166136261;
  for (const c of graine) etat = Math.imul(etat ^ c.charCodeAt(0), 16777619);
  const hasard = () => {
    etat = Math.imul(etat ^ (etat >>> 15), 2246822507) ^ Math.imul(etat ^ (etat >>> 13), 3266489909);
    return (etat >>> 0) / 4294967296;
  };
  const copie = [...liste];
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [copie[i], copie[j]] = [copie[j]!, copie[i]!];
  }
  return copie;
}
