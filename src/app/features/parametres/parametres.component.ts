import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { SettingsService } from '../../core/settings.service';
import { LocationService } from '../../core/location.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { NotificationService } from '../../core/notification.service';
import { PrayerTimesService } from '../../core/prayer-times.service';
import { AdhanService } from '../../core/adhan.service';
import { CLES_PRIERES } from '../../core/settings.service';
import { CleHoraire, Ecole, Langue, MethodeCalcul, Theme, Ville } from '../../core/models';
import { NOMS_HORAIRES, ORDRE_HORAIRES } from '../../core/donnees';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { CarteComponent } from '../../shared/ui/carte.component';
import { BoutonComponent } from '../../shared/ui/bouton.component';
import { LosangeComponent } from '../../shared/motifs';
import { RechercheVilleComponent } from '../../shared/ui/recherche-ville.component';

/** Couleurs d'aperçu des thèmes (pastilles) */
const APERCUS: Record<Theme, string[]> = {
  oualata: ['#f3e6cf', '#a8432a', '#f7efe2'],
  chinguetti: ['#e7e1d6', '#7a4a2a', '#f4f0e8'],
  nuit: ['#2b1a10', '#1f3a68', '#c98b3a'],
  priere: ['#f7efe2', '#e9c98f', '#a8432a', '#1f3a68']
};

@Component({
  selector: 'app-parametres',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EnTeteComponent, CarteComponent, BoutonComponent, LosangeComponent, RechercheVilleComponent],
  templateUrl: './parametres.component.html',
  styleUrl: './parametres.component.scss'
})
export class ParametresComponent {
  protected readonly settings = inject(SettingsService);
  protected readonly location = inject(LocationService);
  protected readonly i18n = inject(I18nService);
  protected readonly notifications = inject(NotificationService);
  protected readonly prieres = inject(PrayerTimesService);
  protected readonly adhan = inject(AdhanService);
  protected readonly t = this.i18n.t;
  protected readonly clesPrieres = CLES_PRIERES;

  /** La ville utilisée peut-elle être mise en favori ? (pas la position GPS) */
  protected readonly villeFavorisable = computed(() => (this.location.gpsActif() ? null : this.location.ville()));

  protected readonly p = this.settings.parametres;
  protected readonly cles = ORDRE_HORAIRES;
  protected readonly noms = NOMS_HORAIRES;
  protected readonly methodes = computed(() => Object.entries(this.t().methodes) as [MethodeCalcul, string][]);
  protected readonly ecoles: Ecole[] = ['malikite', 'hanafite'];
  protected readonly themes: Theme[] = ['oualata', 'chinguetti', 'nuit', 'priere'];
  protected readonly langues: { code: Langue; nom: string }[] = [
    { code: 'fr', nom: 'Français' },
    { code: 'ar', nom: 'العربية' }
  ];
  protected readonly apercus = APERCUS;

  protected nom(cle: CleHoraire): string {
    return this.i18n.langue() === 'ar' ? this.noms[cle].ar : this.noms[cle].fr;
  }

  protected heure(cle: CleHoraire): string {
    return this.prieres.horaires().find((h) => h.cle === cle)?.heure ?? '';
  }

  protected surVille(e: Event): void {
    this.location.choisirVille((e.target as HTMLSelectElement).value);
  }

  protected nomVille(v: Ville): string {
    return this.i18n.langue() === 'ar' ? v.nomAr : v.nomFr;
  }

  protected surVolume(e: Event): void {
    this.adhan.changerVolume(Number((e.target as HTMLInputElement).value) / 100);
  }

  protected surMethode(e: Event): void {
    this.settings.modifier('methode', (e.target as HTMLSelectElement).value as MethodeCalcul);
  }
}
