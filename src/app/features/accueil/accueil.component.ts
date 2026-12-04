import { ChangeDetectionStrategy, Component, computed, inject, untracked } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PrayerTimesService } from '../../core/prayer-times.service';
import { LocationService } from '../../core/location.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { AdhanService } from '../../core/adhan.service';
import { PartageService } from '../../core/partage.service';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { CarteComponent } from '../../shared/ui/carte.component';
import { BoutonComponent } from '../../shared/ui/bouton.component';
import { ArcheNicheComponent, LosangeComponent } from '../../shared/motifs';
import { HorlogeNicheComponent } from './horloge-niche.component';

/** Écran principal : prochaine prière, compte à rebours, horloge en niche, horaires */
@Component({
  selector: 'app-accueil',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    EnTeteComponent,
    CarteComponent,
    BoutonComponent,
    ArcheNicheComponent,
    LosangeComponent,
    HorlogeNicheComponent
  ],
  templateUrl: './accueil.component.html',
  styleUrl: './accueil.component.scss'
})
export class AccueilComponent {
  protected readonly prieres = inject(PrayerTimesService);
  protected readonly i18n = inject(I18nService);
  protected readonly adhan = inject(AdhanService);
  protected readonly partage = inject(PartageService);
  private location = inject(LocationService);

  protected readonly t = this.i18n.t;

  /** Pages secondaires, aussi accessibles sur téléphone (la barre du bas n'a que 5 places) */
  protected readonly liensPlus = computed(() => {
    const t = this.t();
    return [
      { chemin: '/calendrier', libelle: t.navCalendrier, signe: '▦' },
      { chemin: '/ramadan', libelle: t.navRamadan, signe: '☾' },
      { chemin: '/comparer', libelle: t.navComparer, signe: '⇄' },
      { chemin: '/adhkar', libelle: t.adhkarLien, signe: '◈' },
      { chemin: '/a-propos', libelle: t.navAPropos, signe: 'ⓘ' }
    ];
  });

  protected readonly messagePartage = computed(() => {
    const t = this.t();
    switch (this.partage.statut()) {
      case 'partage':
        return t.partageOk;
      case 'copie':
        return t.partageCopie;
      case 'erreur':
        return t.partageErreur;
      default:
        return '';
    }
  });

  protected readonly nomLieu = computed(() => {
    const l = this.location.lieu();
    return this.i18n.langue() === 'ar' ? l.nomAr : l.nomFr;
  });

  /** « jeudi 26 novembre 2026 · 16 joumada al-akhira 1448 » */
  protected readonly dates = computed(() => {
    this.prieres.jour(); // dépendance : ne se recalcule qu'au changement de jour…
    const maintenant = untracked(() => this.prieres.maintenant()); // …pas chaque seconde
    const fuseau = this.location.lieu().fuseau;
    const locale = this.i18n.locale();
    const gregorien = new Intl.DateTimeFormat(locale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: fuseau
    }).format(maintenant);
    const hegirien = new Intl.DateTimeFormat(`${locale.split('-u-')[0]}-u-ca-islamic-umalqura-nu-latn`, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: fuseau
    }).format(maintenant);
    return `${gregorien} · ${hegirien}`;
  });

  /** Provenance des horaires (API AlAdhan ou calcul local) */
  protected readonly texteSource = computed(() => {
    const t = this.t();
    switch (this.prieres.source()) {
      case 'api':
        return t.sourceApi(this.prieres.donneesApi()?.methodeApi ?? '');
      case 'chargement':
        return t.sourceChargement;
      default:
        return t.sourceLocale;
    }
  });

  /** Latitude et longitude du lieu utilisé */
  protected readonly coordonnees = computed(() => {
    const l = this.location.lieu();
    return this.t().coordonnees(l.latitude.toFixed(4), l.longitude.toFixed(4));
  });

  protected readonly nomProchaine = computed(() => {
    const p = this.prieres.prochaine();
    if (!p) return '';
    return this.i18n.langue() === 'ar' ? p.horaire.nomAr : p.horaire.nomFr;
  });

  protected readonly descriptionHorloge = computed(() =>
    this.t().horlogeAria(this.nomProchaine(), Math.round(this.prieres.progressionJour() * 100))
  );
}
