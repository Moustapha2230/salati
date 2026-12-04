import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { PrayerTimesService } from '../../core/prayer-times.service';
import { LocationService } from '../../core/location.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { ORDRE_HORAIRES, NOMS_HORAIRES } from '../../core/donnees';
import { CleHoraire } from '../../core/models';
import { JourCivil, formaterHegire, hegireDe, jourDepuisCle, nombreDeJours } from '../../core/calcul';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { CarteComponent } from '../../shared/ui/carte.component';
import { BoutonComponent } from '../../shared/ui/bouton.component';

interface LigneCalendrier {
  cle: string;
  dateCourte: string;
  hegire: string;
  /** Premier jour d'un mois hégirien : on l'affiche en entier */
  debutMoisHegire: boolean;
  heures: Record<CleHoraire, string>;
  aujourdhui: boolean;
  vendredi: boolean;
}

/** Horaires de tout un mois, calculés sur l'appareil */
@Component({
  selector: 'app-calendrier',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EnTeteComponent, CarteComponent, BoutonComponent],
  templateUrl: './calendrier.component.html',
  styleUrl: './calendrier.component.scss'
})
export class CalendrierComponent {
  private prieres = inject(PrayerTimesService);
  private location = inject(LocationService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  protected readonly cles = ORDRE_HORAIRES;

  /** Décalage en mois par rapport au mois actuel */
  protected readonly decalage = signal(0);

  private readonly aujourdhui = computed<JourCivil>(() => jourDepuisCle(this.prieres.jour()));

  protected readonly mois = computed(() => {
    const a = this.aujourdhui();
    const d = new Date(Date.UTC(a.annee, a.mois - 1 + this.decalage(), 1));
    return { annee: d.getUTCFullYear(), mois: d.getUTCMonth() + 1 };
  });

  protected readonly titreMois = computed(() => {
    const { annee, mois } = this.mois();
    return new Intl.DateTimeFormat(this.i18n.locale(), { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(
      new Date(Date.UTC(annee, mois - 1, 15))
    );
  });

  protected readonly nomLieu = computed(() => {
    const l = this.location.lieu();
    return this.i18n.langue() === 'ar' ? l.nomAr : l.nomFr;
  });

  protected nom(cle: CleHoraire): string {
    return this.i18n.langue() === 'ar' ? NOMS_HORAIRES[cle].ar : NOMS_HORAIRES[cle].fr;
  }

  protected readonly lignes = computed<LigneCalendrier[]>(() => {
    const { annee, mois } = this.mois();
    const lieu = this.location.lieu();
    const locale = this.i18n.locale();
    const auj = this.aujourdhui();
    const formatDate = new Intl.DateTimeFormat(locale, { weekday: 'short', day: 'numeric', timeZone: 'UTC' });
    const lignes: LigneCalendrier[] = [];
    for (let jour = 1; jour <= nombreDeJours(annee, mois); jour++) {
      const j: JourCivil = { annee, mois, jour };
      const h = hegireDe(j);
      const debutMoisHegire = h.jour === 1 || jour === 1;
      const heures = {} as Record<CleHoraire, string>;
      for (const horaire of this.prieres.horairesDe(lieu, j)) heures[horaire.cle] = horaire.heure;
      const date = new Date(Date.UTC(annee, mois - 1, jour, 12));
      lignes.push({
        cle: `${annee}-${mois}-${jour}`,
        dateCourte: formatDate.format(date),
        hegire: debutMoisHegire ? formaterHegire(j, locale, { year: undefined }) : String(h.jour),
        debutMoisHegire,
        heures,
        aujourdhui: auj.annee === annee && auj.mois === mois && auj.jour === jour,
        vendredi: date.getUTCDay() === 5
      });
    }
    return lignes;
  });

  protected changerMois(delta: number): void {
    this.decalage.update((d) => d + delta);
  }
}
