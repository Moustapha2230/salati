import { CleHoraire, Coordonnees, Ville } from './models';

/** Ordre d'affichage des horaires de la journée */
export const ORDRE_HORAIRES: readonly CleHoraire[] = ['fajr', 'chourouq', 'dhuhr', 'asr', 'maghrib', 'isha'];

/** Noms des horaires, toujours affichés dans les deux langues */
export const NOMS_HORAIRES: Record<CleHoraire, { fr: string; ar: string }> = {
  fajr: { fr: 'Fajr', ar: 'الفجر' },
  chourouq: { fr: 'Chourouq', ar: 'الشروق' },
  dhuhr: { fr: 'Dhuhr', ar: 'الظهر' },
  asr: { fr: 'Asr', ar: 'العصر' },
  maghrib: { fr: 'Maghrib', ar: 'المغرب' },
  isha: { fr: 'Isha', ar: 'العشاء' }
};

/** La Kaaba, à La Mecque */
export const KAABA: Coordonnees = { latitude: 21.4225, longitude: 39.8262 };

const FUSEAU_MR = 'Africa/Nouakchott';

/** Villes pré-réglées (Mauritanie) */
export const VILLES: readonly Ville[] = [
  {
    id: 'nouakchott',
    nomFr: 'Nouakchott',
    nomAr: 'نواكشوط',
    latitude: 18.0735,
    longitude: -15.9582,
    fuseau: FUSEAU_MR
  },
  { id: 'nouadhibou', nomFr: 'Nouadhibou', nomAr: 'نواذيبو', latitude: 20.931, longitude: -17.0347, fuseau: FUSEAU_MR },
  { id: 'atar', nomFr: 'Atar', nomAr: 'أطار', latitude: 20.5169, longitude: -13.0499, fuseau: FUSEAU_MR },
  { id: 'kiffa', nomFr: 'Kiffa', nomAr: 'كيفة', latitude: 16.6166, longitude: -11.4044, fuseau: FUSEAU_MR },
  { id: 'rosso', nomFr: 'Rosso', nomAr: 'روصو', latitude: 16.5138, longitude: -15.805, fuseau: FUSEAU_MR },
  { id: 'kaedi', nomFr: 'Kaédi', nomAr: 'كيهيدي', latitude: 16.15, longitude: -13.5047, fuseau: FUSEAU_MR },
  { id: 'zouerate', nomFr: 'Zouerate', nomAr: 'ازويرات', latitude: 22.7354, longitude: -12.4792, fuseau: FUSEAU_MR },
  { id: 'nema', nomFr: 'Néma', nomAr: 'النعمة', latitude: 16.617, longitude: -7.2565, fuseau: FUSEAU_MR },
  { id: 'chinguetti', nomFr: 'Chinguetti', nomAr: 'شنقيط', latitude: 20.463, longitude: -12.364, fuseau: FUSEAU_MR },
  { id: 'oualata', nomFr: 'Oualata', nomAr: 'ولاتة', latitude: 17.3, longitude: -7.0333, fuseau: FUSEAU_MR }
];
