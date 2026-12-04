import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { Langue, Ville } from './models';

/** Réponse de l'API de géocodage Open-Meteo (seuls les champs utiles) */
export interface ReponseGeocodage {
  results?: {
    id: number;
    name: string;
    country?: string;
    admin1?: string;
    latitude: number;
    longitude: number;
    timezone?: string;
  }[];
}

/** Une suggestion : la ville, plus la région et le pays pour lever les ambiguïtés */
export interface SuggestionVille {
  ville: Ville;
  details: string;
}

export const LONGUEUR_MINIMUM = 2;

/** Transforme la réponse de l'API en suggestions (on écarte les lieux sans fuseau) */
export function versSuggestions(r: ReponseGeocodage): SuggestionVille[] {
  return (r.results ?? [])
    .filter((v) => !!v.timezone)
    .map((v) => ({
      ville: {
        id: `monde-${v.id}`,
        nomFr: v.name,
        nomAr: v.name,
        latitude: Math.round(v.latitude * 1e4) / 1e4,
        longitude: Math.round(v.longitude * 1e4) / 1e4,
        fuseau: v.timezone ?? 'UTC'
      },
      details: [v.admin1, v.country].filter((x): x is string => !!x && x !== v.name).join(', ')
    }));
}

/**
 * Recherche de n'importe quelle ville du monde.
 * Utilise l'API gratuite et SANS CLÉ d'Open-Meteo (la même que l'application « prieres »).
 * C'est la seule partie de l'application qui a besoin d'Internet :
 * une fois la ville choisie, les horaires sont calculés hors ligne.
 */
@Injectable({ providedIn: 'root' })
export class GeocodageService {
  private http = inject(HttpClient);
  private readonly url = 'https://geocoding-api.open-meteo.com/v1/search';

  rechercher(texte: string, langue: Langue): Observable<SuggestionVille[]> {
    const params = new HttpParams()
      .set('name', texte.trim())
      .set('count', '8')
      .set('language', langue)
      .set('format', 'json');
    return this.http.get<ReponseGeocodage>(this.url, { params }).pipe(map(versSuggestions));
  }
}
