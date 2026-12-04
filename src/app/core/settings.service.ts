import { Injectable, effect, signal } from '@angular/core';
import { CleHoraire, ClePriere, Ecole, Langue, MethodeCalcul, Parametres, PositionPerso, Theme, Ville } from './models';
import { ORDRE_HORAIRES, VILLES } from './donnees';
import { ecrireStockage, estObjet, lireStockage } from './outils';

const CLE = 'salati:parametres';
export const AJUSTEMENT_MAX = 30;
export const FAVORIS_MAX = 8;

export const METHODES: readonly MethodeCalcul[] = [
  'MuslimWorldLeague',
  'Egyptian',
  'Karachi',
  'UmmAlQura',
  'Dubai',
  'Qatar',
  'Kuwait',
  'MoonsightingCommittee',
  'NorthAmerica',
  'Turkey',
  'Tehran',
  'Singapore',
  'France',
  'Tunisie',
  'Algerie',
  'Maroc'
];
const THEMES: readonly Theme[] = ['oualata', 'chinguetti', 'nuit', 'priere'];
export const CLES_PRIERES: readonly ClePriere[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

function ajustementsNuls(): Record<CleHoraire, number> {
  return { fajr: 0, chourouq: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
}

function toutesLesPrieres(): Record<ClePriere, boolean> {
  return { fajr: true, dhuhr: true, asr: true, maghrib: true, isha: true };
}

/** Une ville relue du stockage est-elle complète et cohérente ? */
export function estVille(v: unknown): v is Ville {
  return (
    estObjet(v) &&
    typeof v['id'] === 'string' &&
    typeof v['nomFr'] === 'string' &&
    typeof v['nomAr'] === 'string' &&
    typeof v['fuseau'] === 'string' &&
    typeof v['latitude'] === 'number' &&
    Math.abs(v['latitude']) <= 90 &&
    typeof v['longitude'] === 'number' &&
    Math.abs(v['longitude']) <= 180
  );
}

/** Réglages par défaut : Nouakchott, Ligue islamique mondiale, Asr malékite */
export function parametresParDefaut(): Parametres {
  const langueNavigateur = typeof navigator !== 'undefined' ? navigator.language : 'fr';
  return {
    villeId: 'nouakchott',
    position: null,
    methode: 'MuslimWorldLeague',
    ecole: 'malikite',
    ajustements: ajustementsNuls(),
    langue: langueNavigateur.toLowerCase().startsWith('ar') ? 'ar' : 'fr',
    theme: 'oualata',
    notifications: false,
    villeMonde: null,
    favoris: [],
    adhanSon: false,
    adhanVolume: 0.8,
    adhanPrieres: toutesLesPrieres()
  };
}

/**
 * Relit les réglages sauvegardés en vérifiant chaque champ :
 * une valeur absente ou abîmée reprend sa valeur par défaut.
 */
export function fusionnerParametres(brut: unknown): Parametres {
  const d = parametresParDefaut();
  if (!estObjet(brut)) return d;

  const ajustements = ajustementsNuls();
  const a = brut['ajustements'];
  if (estObjet(a)) {
    for (const cle of ORDRE_HORAIRES) {
      const v = a[cle];
      if (typeof v === 'number' && Number.isFinite(v)) {
        ajustements[cle] = Math.max(-AJUSTEMENT_MAX, Math.min(AJUSTEMENT_MAX, Math.round(v)));
      }
    }
  }

  const p = brut['position'];
  const position: PositionPerso | null =
    estObjet(p) &&
    typeof p['latitude'] === 'number' &&
    typeof p['longitude'] === 'number' &&
    typeof p['fuseau'] === 'string'
      ? { latitude: p['latitude'], longitude: p['longitude'], fuseau: p['fuseau'] }
      : null;

  const adhanPrieres = toutesLesPrieres();
  const ap = brut['adhanPrieres'];
  if (estObjet(ap)) {
    for (const cle of CLES_PRIERES) {
      const v = ap[cle];
      if (typeof v === 'boolean') adhanPrieres[cle] = v;
    }
  }

  const favorisBruts = brut['favoris'];
  const favoris = Array.isArray(favorisBruts) ? favorisBruts.filter(estVille).slice(0, FAVORIS_MAX) : [];

  const villeId = brut['villeId'];
  const methode = brut['methode'];
  const ecole = brut['ecole'];
  const langue = brut['langue'];
  const theme = brut['theme'];
  const volume = brut['adhanVolume'];
  const villeMonde = brut['villeMonde'];
  return {
    villeId: typeof villeId === 'string' && VILLES.some((v) => v.id === villeId) ? villeId : d.villeId,
    position,
    methode: METHODES.find((m) => m === methode) ?? d.methode,
    ecole: ecole === 'hanafite' || ecole === 'malikite' ? (ecole satisfies Ecole) : d.ecole,
    ajustements,
    langue: langue === 'ar' || langue === 'fr' ? (langue satisfies Langue) : d.langue,
    theme: THEMES.find((t) => t === theme) ?? d.theme,
    notifications: brut['notifications'] === true,
    villeMonde: estVille(villeMonde) ? villeMonde : null,
    favoris,
    adhanSon: brut['adhanSon'] === true,
    adhanVolume: typeof volume === 'number' && volume >= 0 && volume <= 1 ? volume : d.adhanVolume,
    adhanPrieres
  };
}

/** Source unique des réglages ; chaque modification est sauvegardée automatiquement */
@Injectable({ providedIn: 'root' })
export class SettingsService {
  readonly parametres = signal<Parametres>(
    fusionnerParametres(lireStockage(CLE, (v): v is unknown => v !== undefined))
  );

  constructor() {
    effect(() => ecrireStockage(CLE, this.parametres()));
  }

  modifier<K extends keyof Parametres>(cle: K, valeur: Parametres[K]): void {
    this.parametres.update((p) => ({ ...p, [cle]: valeur }));
  }

  /** Ajoute (ou retire) des minutes à un horaire, dans la limite de ±30 */
  ajuster(cle: CleHoraire, delta: number): void {
    this.parametres.update((p) => {
      const valeur = Math.max(-AJUSTEMENT_MAX, Math.min(AJUSTEMENT_MAX, p.ajustements[cle] + delta));
      return { ...p, ajustements: { ...p.ajustements, [cle]: valeur } };
    });
  }

  reinitialiserAjustements(): void {
    this.modifier('ajustements', ajustementsNuls());
  }

  estFavori(id: string | undefined): boolean {
    return !!id && this.parametres().favoris.some((f) => f.id === id);
  }

  /** Ajoute la ville aux favoris, ou l'en retire si elle y est déjà */
  basculerFavori(ville: Ville): void {
    this.parametres.update((p) => {
      const favoris = p.favoris.some((f) => f.id === ville.id)
        ? p.favoris.filter((f) => f.id !== ville.id)
        : [...p.favoris, ville].slice(-FAVORIS_MAX);
      return { ...p, favoris };
    });
  }

  basculerAdhanPriere(cle: ClePriere): void {
    this.parametres.update((p) => ({
      ...p,
      adhanPrieres: { ...p.adhanPrieres, [cle]: !p.adhanPrieres[cle] }
    }));
  }
}
