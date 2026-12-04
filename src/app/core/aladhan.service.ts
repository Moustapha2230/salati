import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { CleHoraire, Ecole, Horaire, Lieu, MethodeCalcul, Parametres } from './models';
import { NOMS_HORAIRES, ORDRE_HORAIRES } from './donnees';
import { formaterHeure } from './outils';
import { JourCivil } from './calcul';

// ─────────────────────────────────────────────────────────────
//  API REST AlAdhan : https://aladhan.com/prayer-times-api
//  GET https://api.aladhan.com/v1/timings/{JJ-MM-AAAA}?latitude=…&longitude=…&method=…
// ─────────────────────────────────────────────────────────────

/** Les champs de la réponse JSON qui nous intéressent */
export interface ReponseAladhan {
  code: number;
  status: string;
  data: {
    timings: Record<'Fajr' | 'Sunrise' | 'Dhuhr' | 'Asr' | 'Sunset' | 'Maghrib' | 'Isha', string>;
    date: {
      readable: string;
      gregorian: { date: string };
      hijri: { day: string; year: string; month: { number: number; en: string; ar: string } };
    };
    meta: { method: { id: number; name: string } };
  };
}

/** Résultat converti pour l'application */
export interface HorairesApi {
  horaires: Horaire[];
  methodeApi: string;
  hijri: { jour: number; mois: number; annee: number; moisAr: string; moisEn: string };
}

/** Correspondance entre nos méthodes et les identifiants « method » de l'API */
export const METHODE_API: Record<MethodeCalcul, number> = {
  Karachi: 1,
  NorthAmerica: 2,
  MuslimWorldLeague: 3,
  UmmAlQura: 4,
  Egyptian: 5,
  Tehran: 7,
  Kuwait: 9,
  Qatar: 10,
  Singapore: 11,
  France: 12,
  Turkey: 13,
  MoonsightingCommittee: 15,
  Dubai: 16,
  Tunisie: 18,
  Algerie: 19,
  Maroc: 21
};

/** « school » : 0 = Shafi (même règle que l'école malékite), 1 = Hanafi */
const ECOLE_API: Record<Ecole, number> = { malikite: 0, hanafite: 1 };

/** Nom du champ JSON pour chacune de nos clés */
const CHAMP_API: Record<CleHoraire, keyof ReponseAladhan['data']['timings']> = {
  fajr: 'Fajr',
  chourouq: 'Sunrise',
  dhuhr: 'Dhuhr',
  asr: 'Asr',
  maghrib: 'Maghrib',
  isha: 'Isha'
};

@Injectable({ providedIn: 'root' })
export class AladhanService {
  private http = inject(HttpClient);
  private readonly url = 'https://api.aladhan.com/v1/timings';

  /** Horaires d'un jour pour un lieu, avec la méthode et l'école choisies */
  horaires(
    lieu: Lieu,
    jour: JourCivil,
    p: Pick<Parametres, 'methode' | 'ecole' | 'ajustements'>
  ): Observable<HorairesApi> {
    const date = `${pad(jour.jour)}-${pad(jour.mois)}-${jour.annee}`;
    const a = p.ajustements;
    // tune = Imsak,Fajr,Sunrise,Dhuhr,Asr,Maghrib,Sunset,Isha,Midnight (en minutes)
    const tune = [0, a.fajr, a.chourouq, a.dhuhr, a.asr, a.maghrib, 0, a.isha, 0].join(',');
    const params = new HttpParams()
      .set('latitude', lieu.latitude)
      .set('longitude', lieu.longitude)
      .set('method', METHODE_API[p.methode])
      .set('school', ECOLE_API[p.ecole])
      .set('tune', tune)
      .set('timezonestring', lieu.fuseau)
      .set('iso8601', 'true'); // heures au format « 2026-11-30T05:42:00+00:00 »

    return this.http.get<ReponseAladhan>(`${this.url}/${date}`, { params }).pipe(
      map((r) => {
        if (r.code !== 200) throw new Error(r.status);
        return convertir(r, lieu);
      })
    );
  }
}

function pad(n: number): string {
  return String(n).padStart(2, '0');
}

/** Transforme le JSON de l'API en horaires de l'application */
export function convertir(r: ReponseAladhan, lieu: Lieu): HorairesApi {
  const horaires = ORDRE_HORAIRES.map((c): Horaire => {
    const instant = new Date(r.data.timings[CHAMP_API[c]]);
    if (isNaN(instant.getTime())) throw new Error(`Heure invalide pour ${c}`);
    return {
      cle: c,
      nomFr: NOMS_HORAIRES[c].fr,
      nomAr: NOMS_HORAIRES[c].ar,
      date: instant,
      heure: formaterHeure(instant, lieu.fuseau),
      estPriere: c !== 'chourouq'
    };
  });
  const h = r.data.date.hijri;
  return {
    horaires,
    methodeApi: r.data.meta.method.name,
    hijri: {
      jour: Number(h.day),
      mois: h.month.number,
      annee: Number(h.year),
      moisAr: h.month.ar,
      moisEn: h.month.en
    }
  };
}
