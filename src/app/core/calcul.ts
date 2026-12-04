import { CalculationMethod, CalculationParameters, Coordinates, Madhab, PrayerTimes } from 'adhan';
import { CleHoraire, Horaire, Lieu, MethodeCalcul, Parametres } from './models';
import { NOMS_HORAIRES, ORDRE_HORAIRES } from './donnees';
import { formaterHeure } from './outils';

// Fonctions pures (sans Angular) : utilisées par l'accueil, le calendrier,
// la page Ramadan et la comparaison de villes. Tout est calculé sur l'appareil.

/** Correspondance entre nos clés et les champs de la librairie adhan */
const CHAMP_ADHAN: Record<CleHoraire, 'fajr' | 'sunrise' | 'dhuhr' | 'asr' | 'maghrib' | 'isha'> = {
  fajr: 'fajr',
  chourouq: 'sunrise',
  dhuhr: 'dhuhr',
  asr: 'asr',
  maghrib: 'maghrib',
  isha: 'isha'
};

/** Méthodes construites ici à partir de leurs angles */
type MethodeMaison = 'France' | 'Tunisie' | 'Algerie' | 'Maroc';

/** Angles (Fajr / Isha) des méthodes qui n'existent pas dans la librairie */
const ANGLES: Record<MethodeMaison, { fajr: number; isha: number }> = {
  France: { fajr: 12, isha: 12 }, // UOIF
  Tunisie: { fajr: 18, isha: 18 },
  Algerie: { fajr: 18, isha: 17 },
  Maroc: { fajr: 19, isha: 17 }
};

/** Imsak (fin du Suhoor) : 10 minutes avant Fajr, comme l'usage le plus courant */
export const IMSAK_MINUTES = 10;

function estMethodeMaison(m: MethodeCalcul): m is MethodeMaison {
  return m in ANGLES;
}

/** Fabrique les paramètres de calcul de la librairie à partir des réglages */
export function parametresCalcul(p: Pick<Parametres, 'methode' | 'ecole' | 'ajustements'>): CalculationParameters {
  let params: CalculationParameters;
  if (estMethodeMaison(p.methode)) {
    params = CalculationMethod.Other();
    params.fajrAngle = ANGLES[p.methode].fajr;
    params.ishaAngle = ANGLES[p.methode].isha;
  } else {
    params = CalculationMethod[p.methode]();
  }
  // Asr : l'école malékite utilise la même règle que l'école chaféite (ombre ×1)
  params.madhab = p.ecole === 'hanafite' ? Madhab.Hanafi : Madhab.Shafi;
  const a = p.ajustements;
  params.adjustments = {
    fajr: a.fajr,
    sunrise: a.chourouq,
    dhuhr: a.dhuhr,
    asr: a.asr,
    maghrib: a.maghrib,
    isha: a.isha
  };
  return params;
}

/** Une date du calendrier civil (sans heure ni fuseau) */
export interface JourCivil {
  annee: number;
  mois: number; // 1 → 12
  jour: number;
}

/** « AAAA-MM-JJ » → JourCivil */
export function jourDepuisCle(cle: string): JourCivil {
  const [annee, mois, jour] = cle.split('-').map(Number);
  return { annee, mois, jour };
}

/** Ajoute des jours à une date civile (gère les fins de mois et d'année) */
export function decalerJour(j: JourCivil, jours: number): JourCivil {
  const d = new Date(Date.UTC(j.annee, j.mois - 1, j.jour + jours));
  return { annee: d.getUTCFullYear(), mois: d.getUTCMonth() + 1, jour: d.getUTCDate() };
}

export function nombreDeJours(annee: number, mois: number): number {
  return new Date(Date.UTC(annee, mois, 0)).getUTCDate();
}

/** Les 6 horaires d'un jour donné, pour un lieu donné */
export function horairesPour(lieu: Lieu, j: JourCivil, params: CalculationParameters): Horaire[] {
  // adhan lit l'année, le mois et le jour de la date fournie : on lui donne
  // le jour civil du lieu (pas celui de l'appareil)
  const date = new Date(j.annee, j.mois - 1, j.jour);
  const pt = new PrayerTimes(new Coordinates(lieu.latitude, lieu.longitude), date, params);
  return ORDRE_HORAIRES.map((c) => {
    const instant = pt[CHAMP_ADHAN[c]];
    return {
      cle: c,
      nomFr: NOMS_HORAIRES[c].fr,
      nomAr: NOMS_HORAIRES[c].ar,
      date: instant,
      heure: formaterHeure(instant, lieu.fuseau),
      estPriere: c !== 'chourouq'
    };
  });
}

/** Heure de l'Imsak à partir des horaires du jour */
export function imsakDe(horaires: Horaire[]): Date | null {
  const fajr = horaires.find((h) => h.cle === 'fajr');
  return fajr ? new Date(fajr.date.getTime() - IMSAK_MINUTES * 60_000) : null;
}

// ─────────────────────────────────────────────────────────────
//  Calendrier hégirien (Umm al-Qura, fourni par le navigateur via Intl)
// ─────────────────────────────────────────────────────────────

export interface JourHegire {
  annee: number;
  mois: number; // 1 = Mouharram … 9 = Ramadan … 12 = Dhou al-hijja
  jour: number;
}

const FORMAT_HEGIRE_NUMERIQUE = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', {
  timeZone: 'UTC',
  day: 'numeric',
  month: 'numeric',
  year: 'numeric'
});

/** Date hégirienne correspondant à un jour civil */
export function hegireDe(j: JourCivil): JourHegire {
  const parties = FORMAT_HEGIRE_NUMERIQUE.formatToParts(new Date(Date.UTC(j.annee, j.mois - 1, j.jour, 12)));
  const lire = (type: Intl.DateTimeFormatPartTypes): number =>
    parseInt(parties.find((p) => p.type === type)?.value ?? '0', 10);
  return { annee: lire('year'), mois: lire('month'), jour: lire('day') };
}

/** « 16 joumada al-akhira 1448 » (ou en arabe) pour un jour civil */
export function formaterHegire(j: JourCivil, locale: string, options: Intl.DateTimeFormatOptions = {}): string {
  const base = locale.split('-u-')[0];
  return new Intl.DateTimeFormat(`${base}-u-ca-islamic-umalqura-nu-latn`, {
    timeZone: 'UTC',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    ...options
  }).format(new Date(Date.UTC(j.annee, j.mois - 1, j.jour, 12)));
}

export const MOIS_RAMADAN = 9;

export interface InfosRamadan {
  /** Ramadan en cours aujourd'hui ? */
  enCours: boolean;
  /** Jour du Ramadan (1 → 30) s'il est en cours */
  jourRamadan: number | null;
  /** Premier jour du Ramadan (en cours ou prochain) */
  debut: JourCivil;
  /** Dernier jour du Ramadan (veille de l'Aïd al-Fitr) */
  fin: JourCivil;
  /** Jours avant le début (0 s'il est en cours) */
  joursAvant: number;
}

/**
 * Cherche le Ramadan en cours ou le prochain, jour après jour
 * (au plus un peu plus d'une année hégirienne).
 */
export function infosRamadan(aujourdhui: JourCivil): InfosRamadan {
  const h = hegireDe(aujourdhui);
  const enCours = h.mois === MOIS_RAMADAN;
  let debut = aujourdhui;
  let joursAvant = 0;
  if (enCours) {
    debut = decalerJour(aujourdhui, -(h.jour - 1));
  } else {
    for (let i = 1; i <= 400; i++) {
      const j = decalerJour(aujourdhui, i);
      const hj = hegireDe(j);
      if (hj.mois === MOIS_RAMADAN) {
        debut = j;
        joursAvant = i;
        break;
      }
    }
  }
  let fin = debut;
  for (let i = 28; i <= 31; i++) {
    const j = decalerJour(debut, i);
    if (hegireDe(j).mois !== MOIS_RAMADAN) {
      fin = decalerJour(j, -1);
      break;
    }
  }
  return { enCours, jourRamadan: enCours ? h.jour : null, debut, fin, joursAvant };
}

/** Écart en minutes entre deux instants (b − a), arrondi */
export function ecartMinutes(a: Date, b: Date): number {
  return Math.round((b.getTime() - a.getTime()) / 60_000);
}

/** Durée « 13 h 05 » à partir de millisecondes */
export function formaterHeuresMinutes(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000));
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}
