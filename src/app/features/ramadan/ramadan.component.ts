import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { PrayerTimesService } from '../../core/prayer-times.service';
import { LocationService } from '../../core/location.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { JourCivil, formaterHeuresMinutes, infosRamadan, jourDepuisCle } from '../../core/calcul';
import { formaterDuree, formaterHeure } from '../../core/outils';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { CarteComponent } from '../../shared/ui/carte.component';
import { ArcheNicheComponent, LosangeComponent } from '../../shared/motifs';

interface Repere {
  type: 'suhoor' | 'iftar';
  cible: Date;
  demain: boolean;
}

/** Suhoor (Imsak), Iftar (Maghrib), durée du jeûne et dates du Ramadan, hors ligne */
@Component({
  selector: 'app-ramadan',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EnTeteComponent, CarteComponent, ArcheNicheComponent, LosangeComponent],
  templateUrl: './ramadan.component.html',
  styleUrl: './ramadan.component.scss'
})
export class RamadanComponent {
  protected readonly prieres = inject(PrayerTimesService);
  private location = inject(LocationService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly nomLieu = computed(() => {
    const l = this.location.lieu();
    return this.i18n.langue() === 'ar' ? l.nomAr : l.nomFr;
  });

  /** Ne se recalcule qu'au changement de jour */
  protected readonly infos = computed(() => infosRamadan(jourDepuisCle(this.prieres.jour())));

  protected readonly iftar = computed(() => this.prieres.horaires().find((h) => h.cle === 'maghrib')?.date ?? null);
  private readonly iftarDemain = computed(
    () => this.prieres.horairesDemain().find((h) => h.cle === 'maghrib')?.date ?? null
  );

  protected readonly heureImsak = computed(() => this.heure(this.prieres.imsak()));
  protected readonly heureIftar = computed(() => this.heure(this.iftar()));

  /** Prochain repère : fin du Suhoor ou Iftar */
  protected readonly repere = computed<Repere | null>(() => {
    const t = this.prieres.maintenant().getTime();
    const imsak = this.prieres.imsak();
    const iftar = this.iftar();
    if (!imsak || !iftar) return null;
    if (t < imsak.getTime()) return { type: 'suhoor', cible: imsak, demain: false };
    if (t < iftar.getTime()) return { type: 'iftar', cible: iftar, demain: false };
    const imsakDemain = this.prieres.imsakDemain();
    return imsakDemain ? { type: 'suhoor', cible: imsakDemain, demain: true } : null;
  });

  protected readonly tempsRestant = computed(() => {
    const r = this.repere();
    return r ? formaterDuree(r.cible.getTime() - this.prieres.maintenant().getTime()) : '';
  });

  /** % du jeûne écoulé (null en dehors du jeûne) */
  protected readonly progression = computed<number | null>(() => {
    const imsak = this.prieres.imsak();
    const iftar = this.iftar();
    const t = this.prieres.maintenant().getTime();
    if (!imsak || !iftar || t < imsak.getTime() || t >= iftar.getTime()) return null;
    return Math.round(((t - imsak.getTime()) / (iftar.getTime() - imsak.getTime())) * 100);
  });

  protected readonly dureeJeune = computed(() => {
    const imsak = this.prieres.imsak();
    const iftar = this.iftar() ?? this.iftarDemain();
    return imsak && iftar ? formaterHeuresMinutes(iftar.getTime() - imsak.getTime()) : '';
  });

  protected readonly annonce = computed(() => {
    const i = this.infos();
    const t = this.t();
    const periode = t.ramadanPeriode(this.date(i.debut), this.date(i.fin));
    if (i.enCours) return { titre: t.ramadanMoubarak, detail: `${t.ramadanJour(i.jourRamadan ?? 1)} · ${periode}` };
    return { titre: t.ramadanDans(i.joursAvant, this.date(i.debut)), detail: periode };
  });

  private heure(d: Date | null): string {
    return d ? formaterHeure(d, this.location.lieu().fuseau) : '--:--';
  }

  private date(j: JourCivil): string {
    return new Intl.DateTimeFormat(this.i18n.locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(Date.UTC(j.annee, j.mois - 1, j.jour, 12)));
  }
}
