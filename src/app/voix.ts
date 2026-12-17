/** Voix anglaise du téléphone (Web Speech). Les voix peuvent arriver après le chargement. */
export function voixAnglaise(): SpeechSynthesisVoice | undefined {
  return globalThis.speechSynthesis?.getVoices().find((v) => v.lang.toLowerCase().startsWith('en'));
}

export function suivreVoix(prevenir: () => void): () => void {
  globalThis.speechSynthesis?.addEventListener('voiceschanged', prevenir);
  return () => globalThis.speechSynthesis?.removeEventListener('voiceschanged', prevenir);
}

export function lire(texte: string): void {
  const voix = voixAnglaise();
  if (!voix) return;
  const phrase = new SpeechSynthesisUtterance(texte);
  phrase.voice = voix;
  phrase.lang = voix.lang;
  speechSynthesis.cancel();
  speechSynthesis.speak(phrase);
}
