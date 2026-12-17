// Icônes de la carte des niveaux : un emoji par thème, et deux pictogrammes dessinés.
const PAR_THEME: Record<string, string> = {
  famille: '👨‍👩‍👧',
  nourriture: '🍎',
  maison: '🏠',
  voyages: '✈️',
  travail: '💼',
  idees: '💭',
  bureau: '🖥️',
  emploi: '🧑‍💼',
  reunions: '📅',
  services: '🛍️',
  economie: '📈',
  'mots-outils': '🧩',
  notes: '📝',
  global: '🎯',
  article: '📰',
  magasin: '🏪',
  investissement: '💰',
  marketing: '📣',
  industrie: '🏗️',
  ville: '🏙️',
  compta: '🧮',
  banque: '🏦',
  budget: '💶',
};

export function iconeDuTheme(themeId: string): string {
  return PAR_THEME[themeId] ?? '📘';
}

export function Coche() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}

export function Cadenas() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}
