// ─────────────────────────────────────────────────────────────
//  Types partagés de l'application (aucun « any »)
// ─────────────────────────────────────────────────────────────

export type Langue = 'fr' | 'ar';
export type Direction = 'ltr' | 'rtl';

/** Thèmes au choix de l'utilisateur */
export type Theme = 'oualata' | 'chinguetti' | 'nuit' | 'priere';

/** Les 6 horaires affichés (Chourouq = lever du soleil, ce n'est pas une prière) */
export type CleHoraire = 'fajr' | 'chourouq' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
/** Les 5 prières obligatoires */
export type ClePriere = Exclude<CleHoraire, 'chourouq'>;

/** Méthodes de calcul proposées par la librairie « adhan » */
export type MethodeCalcul =
  | 'MuslimWorldLeague'
  | 'Egyptian'
  | 'Karachi'
  | 'UmmAlQura'
  | 'Dubai'
  | 'Qatar'
  | 'Kuwait'
  | 'MoonsightingCommittee'
  | 'NorthAmerica'
  | 'Turkey'
  | 'Tehran'
  | 'Singapore'
  // Méthodes construites à partir des angles officiels (absentes de la librairie)
  | 'France'
  | 'Tunisie'
  | 'Algerie'
  | 'Maroc';

/** École juridique pour l'heure de Asr (malékite = ombre ×1, hanafite = ombre ×2) */
export type Ecole = 'malikite' | 'hanafite';

export interface Coordonnees {
  latitude: number;
  longitude: number;
}

/** Une ville pré-réglée */
export interface Ville extends Coordonnees {
  id: string;
  nomFr: string;
  nomAr: string;
  fuseau: string; // fuseau IANA, ex. « Africa/Nouakchott »
}

/** Le lieu utilisé pour les calculs (ville pré-réglée ou position GPS) */
export interface Lieu extends Coordonnees {
  /** Identifiant de la ville (absent pour la position GPS) */
  id?: string;
  nomFr: string;
  nomAr: string;
  fuseau: string;
}

export interface PositionPerso extends Coordonnees {
  fuseau: string;
}

/** Tous les réglages, sauvegardés en localStorage */
export interface Parametres {
  villeId: string;
  position: PositionPerso | null; // si non nul, remplace la ville
  methode: MethodeCalcul;
  ecole: Ecole;
  ajustements: Record<CleHoraire, number>; // minutes, de -30 à +30
  langue: Langue;
  theme: Theme;
  notifications: boolean;
  /** Ville trouvée par la recherche mondiale (remplace la ville pré-réglée) */
  villeMonde: Ville | null;
  /** Villes favorites (8 au plus) */
  favoris: Ville[];
  /** Son de l'adhan joué à l'heure de la prière */
  adhanSon: boolean;
  adhanVolume: number; // de 0 à 1
  adhanPrieres: Record<ClePriere, boolean>;
}

/** Un horaire calculé pour la journée */
export interface Horaire {
  cle: CleHoraire;
  nomFr: string;
  nomAr: string;
  date: Date; // instant exact
  heure: string; // « 05:42 » dans le fuseau du lieu
  estPriere: boolean;
}

export interface ProchainePriere {
  horaire: Horaire;
  demain: boolean;
}

/** Données du Coran (exemple local) */
export interface Verset {
  numero: number;
  texte: string;
  traduction: string;
}

export interface Sourate {
  numero: number;
  nomAr: string;
  nomFr: string;
  sens: string;
  revelation: 'mecquoise' | 'medinoise';
  versets: Verset[];
}

export interface MarquePage {
  sourate: number;
  verset: number;
}

/** Une invocation (dhikr) */
export type MomentDhikr = 'matin' | 'soir' | 'les-deux';

export interface Dhikr {
  id: string;
  moment: MomentDhikr;
  arabeMatin: string;
  arabeSoir?: string; // texte différent le soir (ex. « أمسينا » au lieu de « أصبحنا »)
  traductionMatin: string;
  traductionSoir?: string;
  repetitions: number;
  source: string;
}
