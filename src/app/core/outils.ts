import { Coordonnees } from './models';

// Petites fonctions pures (sans Angular) : faciles à lire et à tester.

/** Lecture sûre de localStorage (mode privé, quota plein…) */
export function lireStockage<T>(cle: string, valide: (v: unknown) => v is T): T | null {
  try {
    const brut = localStorage.getItem(cle);
    if (brut === null) return null;
    const valeur: unknown = JSON.parse(brut);
    return valide(valeur) ? valeur : null;
  } catch {
    return null;
  }
}

export function ecrireStockage(cle: string, valeur: unknown): void {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // stockage indisponible : l'application continue sans sauvegarde
  }
}

export function estObjet(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

/** Date du jour (année, mois, jour) telle qu'on la voit dans un fuseau donné */
export function jourDans(instant: Date, fuseau: string): { annee: number; mois: number; jour: number } {
  const parties = new Intl.DateTimeFormat('en-CA', {
    timeZone: fuseau,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }).formatToParts(instant);
  const lire = (type: Intl.DateTimeFormatPartTypes): number => Number(parties.find((p) => p.type === type)?.value ?? 0);
  return { annee: lire('year'), mois: lire('month'), jour: lire('day') };
}

/** Clé « AAAA-MM-JJ » : change exactement à minuit dans le fuseau du lieu */
export function cleJour(instant: Date, fuseau: string): string {
  const { annee, mois, jour } = jourDans(instant, fuseau);
  return `${annee}-${String(mois).padStart(2, '0')}-${String(jour).padStart(2, '0')}`;
}

/** « 05:42 » dans le fuseau du lieu (chiffres latins, 24 h) */
export function formaterHeure(instant: Date, fuseau: string): string {
  return new Intl.DateTimeFormat('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
    timeZone: fuseau
  }).format(instant);
}

/** Durée en « 02:15:07 » */
export function formaterDuree(ms: number): string {
  const total = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':');
}

/** Distance à vol d'oiseau (formule de Haversine), en kilomètres */
export function distanceKm(a: Coordonnees, b: Coordonnees): number {
  const R = 6371;
  const rad = (d: number): number => (d * Math.PI) / 180;
  const dLat = rad(b.latitude - a.latitude);
  const dLon = rad(b.longitude - a.longitude);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Ramène un angle dans [0, 360[ */
export function normaliserAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

/** Plus petit écart entre deux angles, dans [-180, 180] */
export function ecartAngle(a: number, b: number): number {
  return ((a - b + 540) % 360) - 180;
}

/** Fabrique des identifiants uniques (pour aria-labelledby, etc.) */
let compteurId = 0;
export function idUnique(prefixe: string): string {
  compteurId += 1;
  return `${prefixe}-${compteurId}`;
}
