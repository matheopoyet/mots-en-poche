// Objectif quotidien : minutes d'étude par jour, semaine en cours, fichier de rappel pour le calendrier.
import { ajouterJours } from './dates';
import { debutDeSemaine, type DebutSemaine } from './semaines';

export const OBJECTIFS = [10, 20, 30] as const;
export const OBJECTIF_PAR_DEFAUT = 20;
export const HEURE_PAR_DEFAUT = '19:00';

/** Clé du réglage qui garde les secondes passées dans l'appli un jour donné. */
export const cleSecondes = (jour: string) => `secondes:${jour}`;

export function lireObjectif(valeur: string | undefined): number {
  const n = Number(valeur);
  return OBJECTIFS.includes(n as (typeof OBJECTIFS)[number]) ? n : OBJECTIF_PAR_DEFAUT;
}

export function lireHeure(valeur: string | undefined): string {
  return valeur && /^([01]\d|2[0-3]):[0-5]\d$/.test(valeur) ? valeur : HEURE_PAR_DEFAUT;
}

/** Les secondes de chaque jour, tirées des lignes de réglages « secondes:AAAA-MM-JJ ». */
export function secondesParJour(lignes: { cle: string; valeur: string }[]): Record<string, number> {
  const resultat: Record<string, number> = {};
  for (const { cle, valeur } of lignes) {
    if (cle.startsWith('secondes:') && Number.isFinite(Number(valeur))) resultat[cle.slice(9)] = Number(valeur);
  }
  return resultat;
}

export interface JourDeLaSemaine {
  jour: string;
  secondes: number;
  atteint: boolean;
  aujourdhui: boolean;
}

/** Les 7 jours de la semaine en cours, du premier jour de la semaine au dernier. */
export function semaineEnCours(
  secondes: Record<string, number>,
  aujourdhui: string,
  debut: DebutSemaine,
  objectifMinutes: number,
): JourDeLaSemaine[] {
  const premier = debutDeSemaine(aujourdhui, debut);
  return Array.from({ length: 7 }, (_, i) => {
    const jour = ajouterJours(premier, i);
    const s = secondes[jour] ?? 0;
    return { jour, secondes: s, atteint: s >= objectifMinutes * 60, aujourdhui: jour === aujourdhui };
  });
}

/** Minutes entières restant à faire aujourd'hui pour atteindre l'objectif (0 si c'est fait). */
export function minutesRestantes(secondes: number, objectifMinutes: number): number {
  return Math.max(0, Math.ceil((objectifMinutes * 60 - secondes) / 60));
}

const pad = (n: number) => String(n).padStart(2, '0');

/** Date locale AAAAMMJJ sans tirets, pour un fichier .ics. */
const compact = (jour: string) => jour.replaceAll('-', '');

/** Premier jour du rappel : aujourd'hui si l'heure n'est pas passée, sinon demain. */
function premierRappel(heure: string, maintenant: Date) {
  const [h, m] = heure.split(':').map(Number) as [number, number];
  const aujourdhui = `${maintenant.getFullYear()}-${pad(maintenant.getMonth() + 1)}-${pad(maintenant.getDate())}`;
  const heurePassee = maintenant.getHours() * 60 + maintenant.getMinutes() >= h * 60 + m;
  return { jour: heurePassee ? ajouterJours(aujourdhui, 1) : aujourdhui, h, m };
}

const titreRappel = (minutes: number) => `Mots en poche : ${minutes} minutes d'anglais`;

/**
 * Lien qui ouvre Google Agenda avec l'événement quotidien déjà rempli (Android n'ouvre pas les fichiers .ics avec Google Agenda).
 * Les heures n'ont pas de fuseau : ce sont celles de l'agenda.
 */
export function lienGoogleAgenda({ heure, minutes, lien, maintenant }: {
  heure: string;
  minutes: number;
  lien: string;
  maintenant: Date;
}): string {
  const { jour, h, m } = premierRappel(heure, maintenant);
  const fin = h * 60 + m + minutes;
  const jourFin = fin >= 24 * 60 ? ajouterJours(jour, 1) : jour;
  const dates = `${compact(jour)}T${pad(h)}${pad(m)}00/${compact(jourFin)}T${pad(Math.floor(fin / 60) % 24)}${pad(fin % 60)}00`;
  const parametres = new URLSearchParams({
    action: 'TEMPLATE',
    text: titreRappel(minutes),
    details: `Ouvre l'appli : ${lien}`,
    dates,
    recur: 'RRULE:FREQ=DAILY',
  });
  return `https://calendar.google.com/calendar/render?${parametres}`;
}

const echapper = (texte: string) => texte.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

/** Plie une ligne trop longue (limite de 75 octets du format) : on coupe court pour ne jamais couper un accent. */
function plier(ligne: string): string {
  const morceaux: string[] = [];
  let reste = ligne;
  while (reste.length > 60) {
    morceaux.push(reste.slice(0, 60));
    reste = ' ' + reste.slice(60);
  }
  morceaux.push(reste);
  return morceaux.join('\r\n');
}

/**
 * Fichier de calendrier (.ics) : un événement quotidien à l'heure choisie, avec une alarme au début.
 * L'heure est « flottante » (heure locale du téléphone). Le premier jour est aujourd'hui si l'heure n'est pas passée, sinon demain.
 */
export function fabriquerIcs({ heure, minutes, lien, maintenant }: {
  heure: string;
  minutes: number;
  lien: string;
  maintenant: Date;
}): string {
  const { jour: premier, h, m } = premierRappel(heure, maintenant);
  const titre = titreRappel(minutes);
  const stamp = `${maintenant.getUTCFullYear()}${pad(maintenant.getUTCMonth() + 1)}${pad(maintenant.getUTCDate())}T${pad(maintenant.getUTCHours())}${pad(maintenant.getUTCMinutes())}00Z`;
  const lignes = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Mots en poche//Rappel quotidien//FR',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    'UID:rappel-quotidien@mots-en-poche',
    `DTSTAMP:${stamp}`,
    `DTSTART:${compact(premier)}T${pad(h)}${pad(m)}00`,
    `DURATION:PT${minutes}M`,
    'RRULE:FREQ=DAILY',
    `SUMMARY:${echapper(titre)}`,
    `DESCRIPTION:${echapper(`Ouvre l'appli : ${lien}`)}`,
    `URL:${lien}`,
    'BEGIN:VALARM',
    'ACTION:DISPLAY',
    `DESCRIPTION:${echapper(titre)}`,
    'TRIGGER:PT0S',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];
  return lignes.map(plier).join('\r\n') + '\r\n';
}
