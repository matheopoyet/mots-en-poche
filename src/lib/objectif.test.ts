import { describe, expect, it } from 'vitest';
import { fabriquerIcs, lienGoogleAgenda, lireHeure, lireObjectif, minutesRestantes, secondesParJour, semaineEnCours } from './objectif';

describe('objectif quotidien', () => {
  it('garde 20 minutes si la valeur est inconnue', () => {
    expect(lireObjectif(undefined)).toBe(20);
    expect(lireObjectif('45')).toBe(20);
    expect(lireObjectif('30')).toBe(30);
  });
  it('garde 19:00 si l\'heure est illisible', () => {
    expect(lireHeure('7:5')).toBe('19:00');
    expect(lireHeure('25:00')).toBe('19:00');
    expect(lireHeure('08:30')).toBe('08:30');
  });
  it('lit les secondes de chaque jour et ignore les autres réglages', () => {
    expect(secondesParJour([
      { cle: 'secondes:2026-12-21', valeur: '300' },
      { cle: 'secondes:2026-12-22', valeur: 'abc' },
      { cle: 'theme', valeur: 'sombre' },
    ])).toEqual({ '2026-12-21': 300 });
  });
  it('compte les minutes restantes, arrondies au-dessus', () => {
    expect(minutesRestantes(0, 20)).toBe(20);
    expect(minutesRestantes(61, 20)).toBe(19);
    expect(minutesRestantes(1200, 20)).toBe(0);
    expect(minutesRestantes(5000, 20)).toBe(0);
  });
  it('donne les 7 jours de la semaine avec ceux où l\'objectif est atteint', () => {
    // Le 22/12/2026 est un mardi.
    const lundi = semaineEnCours({ '2026-12-21': 1200, '2026-12-22': 600 }, '2026-12-22', 'lundi', 20);
    expect(lundi.map((j) => j.jour)).toEqual(['2026-12-21', '2026-12-22', '2026-12-23', '2026-12-24', '2026-12-25', '2026-12-26', '2026-12-27']);
    expect(lundi.map((j) => j.atteint)).toEqual([true, false, false, false, false, false, false]);
    expect(lundi[1]!.aujourdhui).toBe(true);
    const dimanche = semaineEnCours({}, '2026-12-22', 'dimanche', 20);
    expect(dimanche[0]!.jour).toBe('2026-12-20');
  });
});

describe('lien Google Agenda', () => {
  const parametres = (heure: string, h: number) =>
    new URL(lienGoogleAgenda({ heure, minutes: 20, lien: 'https://exemple.fr/app/', maintenant: new Date(2026, 11, 22, h, 0) })).searchParams;

  it('crée un événement quotidien à l\'heure choisie', () => {
    const p = parametres('19:00', 10);
    expect(p.get('recur')).toBe('RRULE:FREQ=DAILY');
    expect(p.get('dates')).toBe('20261222T190000/20261222T192000');
    expect(p.get('details')).toContain('https://exemple.fr/app/');
  });
  it('commence demain si l\'heure est passée et finit après minuit si besoin', () => {
    expect(parametres('19:00', 20).get('dates')).toBe('20261223T190000/20261223T192000');
    expect(parametres('23:50', 10).get('dates')).toBe('20261222T235000/20261223T001000');
  });
});

describe('fichier de rappel .ics', () => {
  const ics = (heure: string, h: number) =>
    fabriquerIcs({ heure, minutes: 20, lien: 'https://exemple.fr/app/', maintenant: new Date(2026, 11, 22, h, 0) })
      .replace(/\r\n /g, '');

  it('répète chaque jour et sonne à l\'heure choisie', () => {
    const f = ics('19:00', 10);
    expect(f).toContain('RRULE:FREQ=DAILY');
    expect(f).toContain('BEGIN:VALARM');
    expect(f).toContain('TRIGGER:PT0S');
    expect(f).toContain('DTSTART:20261222T190000');
    expect(f).toContain('DURATION:PT20M');
    expect(f).toContain('URL:https://exemple.fr/app/');
  });
  it('commence demain si l\'heure du jour est passée', () => {
    expect(ics('19:00', 20)).toContain('DTSTART:20261223T190000');
  });
  it('utilise des fins de ligne CRLF', () => {
    expect(ics('19:00', 10).split('\n').every((l) => l === '' || l.endsWith('\r'))).toBe(true);
  });
});
