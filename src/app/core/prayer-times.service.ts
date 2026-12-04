import { DestroyRef, Injectable, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { catchError, debounceTime, map, of, switchMap } from 'rxjs';
import { CalculationParameters, Coordinates, Qibla } from 'adhan';
import { AladhanService, HorairesApi } from './aladhan.service';
import { SettingsService } from './settings.service';
import { LocationService } from './location.service';
import { ClePriere, Horaire, Lieu, ProchainePriere } from './models';
import { KAABA } from './donnees';
import { cleJour, distanceKm, formaterDuree, formaterHeure, normaliserAngle } from './outils';
import { JourCivil, decalerJour, horairesPour, imsakDe, jourDepuisCle, parametresCalcul } from './calcul';

/** Égalité « par valeur » : évite de relancer les effets chaque seconde */
function memeProchaine(a: ProchainePriere | null, b: ProchainePriere | null): boolean {
  return a?.horaire.cle === b?.horaire.cle && a?.horaire.date.getTime() === b?.horaire.date.getTime();
}

/** D'où viennent les horaires affichés */
export type SourceHoraires = 'api' | 'chargement' | 'local';

/**
 * Horaires du jour récupérés depuis l'API REST AlAdhan (méthode et école envoyées à l'API).
 * En attendant la réponse, ou sans Internet, ils sont calculés localement
 * (librairie « adhan ») : l'application continue de fonctionner hors ligne.
 */
@Injectable({ providedIn: 'root' })
export class PrayerTimesService {
  private settings = inject(SettingsService);
  private location = inject(LocationService);
  private aladhan = inject(AladhanService);

  /** L'heure actuelle, mise à jour chaque seconde */
  readonly maintenant = signal(new Date());

  /** « AAAA-MM-JJ » : ne change qu'à minuit (heure du lieu) → recalcul automatique */
  readonly jour = computed(() => cleJour(this.maintenant(), this.location.lieu().fuseau));

  /** Paramètres de calcul (méthode, école, ajustements) : partagés avec les autres pages */
  readonly parametresCalcul = computed<CalculationParameters>(() => parametresCalcul(this.settings.parametres()));

  /** Ce qu'on demande à l'API : change quand le jour, le lieu ou un réglage de calcul change */
  private readonly requeteApi = computed(
    () => {
      const p = this.settings.parametres();
      const lieu = this.location.lieu();
      const jour = this.jour();
      return {
        cle: [jour, lieu.latitude, lieu.longitude, lieu.fuseau, p.methode, p.ecole, JSON.stringify(p.ajustements)].join(
          '|'
        ),
        lieu,
        jour: jourDepuisCle(jour),
        reglages: { methode: p.methode, ecole: p.ecole, ajustements: p.ajustements }
      };
    },
    { equal: (a, b) => a.cle === b.cle }
  );

  /** Dernière réponse de l'API, avec la requête à laquelle elle correspond */
  private readonly reponseApi = signal<{ cle: string; resultat: HorairesApi } | null>(null);
  private readonly erreurApi = signal<string | null>(null);

  /** Réponse de l'API valable pour la requête actuelle (sinon null) */
  readonly donneesApi = computed(() => {
    const r = this.reponseApi();
    return r && r.cle === this.requeteApi().cle ? r.resultat : null;
  });

  readonly source = computed<SourceHoraires>(() => {
    if (this.donneesApi()) return 'api';
    return this.erreurApi() === this.requeteApi().cle ? 'local' : 'chargement';
  });

  /** Les 6 horaires du jour : ceux de l'API dès qu'ils sont arrivés, sinon le calcul local */
  readonly horaires = computed<Horaire[]>(() => this.donneesApi()?.horaires ?? this.calculer(this.jour(), 0));
  readonly horairesDemain = computed<Horaire[]>(() => this.calculer(this.jour(), 1));

  /** Imsak (fin du Suhoor) d'aujourd'hui et de demain */
  readonly imsak = computed(() => imsakDe(this.horaires()));
  readonly imsakDemain = computed(() => imsakDe(this.horairesDemain()));

  readonly prochaine = computed<ProchainePriere | null>(
    () => {
      const t = this.maintenant().getTime();
      const aujourdhui = this.horaires().find((h) => h.estPriere && h.date.getTime() > t);
      if (aujourdhui) return { horaire: aujourdhui, demain: false };
      const fajr = this.horairesDemain().find((h) => h.cle === 'fajr');
      return fajr ? { horaire: fajr, demain: true } : null;
    },
    { equal: memeProchaine }
  );

  /** La prière dont le temps est en cours (aucune entre le lever du soleil et Dhuhr, ni avant Fajr) */
  readonly courante = computed<ClePriere | null>(() => {
    const t = this.maintenant().getTime();
    const passes = this.horaires().filter((h) => h.date.getTime() <= t);
    const dernier = passes.at(-1);
    if (!dernier || dernier.cle === 'chourouq') return null;
    return dernier.cle;
  });

  /** Moment de la journée pour le thème « selon la prière » */
  readonly moment = computed<ClePriere>(() => {
    const t = this.maintenant().getTime();
    const passes = this.horaires().filter((h) => h.date.getTime() <= t);
    const dernier = passes.at(-1);
    if (!dernier) return 'isha'; // nuit, avant Fajr
    return dernier.cle === 'chourouq' ? 'fajr' : dernier.cle;
  });

  readonly compteARebours = computed(() => {
    const p = this.prochaine();
    return p ? formaterDuree(p.horaire.date.getTime() - this.maintenant().getTime()) : '--:--:--';
  });

  /** Avancement de 0 à 1 entre Fajr et Isha (pour l'horloge en niche) */
  readonly progressionJour = computed(() => {
    const h = this.horaires();
    const debut = h[0]?.date.getTime() ?? 0;
    const fin = h.at(-1)?.date.getTime() ?? 1;
    const t = this.maintenant().getTime();
    return Math.min(1, Math.max(0, (t - debut) / (fin - debut)));
  });

  readonly heureLocale = computed(() => formaterHeure(this.maintenant(), this.location.lieu().fuseau));

  /** Direction de la Qibla en degrés depuis le nord géographique */
  readonly qibla = computed(() => {
    const l = this.location.lieu();
    return Math.round(normaliserAngle(Qibla(new Coordinates(l.latitude, l.longitude))) * 10) / 10;
  });

  readonly distanceMecque = computed(() => Math.round(distanceKm(this.location.lieu(), KAABA)));

  constructor() {
    const destroyRef = inject(DestroyRef);
    const id = setInterval(() => this.maintenant.set(new Date()), 1000);
    destroyRef.onDestroy(() => clearInterval(id));

    // Appel de l'API à chaque changement de jour, de lieu ou de réglage.
    // switchMap annule la requête précédente si l'utilisateur change vite de ville.
    toObservable(this.requeteApi)
      .pipe(
        debounceTime(150),
        switchMap((req) =>
          this.aladhan.horaires(req.lieu, req.jour, req.reglages).pipe(
            map((resultat) => ({ cle: req.cle, resultat, erreur: false })),
            catchError(() => of({ cle: req.cle, resultat: null, erreur: true }))
          )
        ),
        takeUntilDestroyed(destroyRef)
      )
      .subscribe((r) => {
        if (r.resultat) {
          this.reponseApi.set({ cle: r.cle, resultat: r.resultat });
          this.erreurApi.set(null);
        } else {
          this.erreurApi.set(r.cle);
        }
      });
  }

  /** Horaires d'un lieu et d'un jour quelconques, avec les réglages actuels */
  horairesDe(lieu: Lieu, jour: JourCivil): Horaire[] {
    return horairesPour(lieu, jour, this.parametresCalcul());
  }

  private calculer(cle: string, decalageJours: number): Horaire[] {
    return this.horairesDe(this.location.lieu(), decalerJour(jourDepuisCle(cle), decalageJours));
  }
}
