import { Injectable, computed, inject, signal } from '@angular/core';
import { PrayerTimesService } from './prayer-times.service';
import { LocationService } from './location.service';
import { I18nService } from './i18n/i18n.service';
import { formaterHegire, jourDepuisCle } from './calcul';

export type StatutPartage = 'partage' | 'copie' | 'erreur';

/**
 * Partage des horaires du jour :
 *  1. Web Share API (menu de partage natif du téléphone : WhatsApp, SMS…)
 *  2. sinon copie dans le presse-papiers
 */
@Injectable({ providedIn: 'root' })
export class PartageService {
  private prieres = inject(PrayerTimesService);
  private location = inject(LocationService);
  private i18n = inject(I18nService);

  readonly statut = signal<StatutPartage | null>(null);
  private minuteur?: ReturnType<typeof setTimeout>;

  /** Texte partagé, recalculé automatiquement (langue, ville, ajustements…) */
  readonly texte = computed(() => {
    const t = this.i18n.t();
    const ar = this.i18n.langue() === 'ar';
    const lieu = this.location.lieu();
    const jour = jourDepuisCle(this.prieres.jour());
    const gregorien = new Intl.DateTimeFormat(this.i18n.locale(), {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      timeZone: 'UTC'
    }).format(new Date(Date.UTC(jour.annee, jour.mois - 1, jour.jour, 12)));
    const lignes = this.prieres.horaires().map((h) => `${ar ? h.nomAr : h.nomFr} : ${h.heure}`);
    return [
      `🕌 ${t.partageTitre} – ${ar ? lieu.nomAr : lieu.nomFr}`,
      `${gregorien} · ${formaterHegire(jour, this.i18n.locale())}`,
      '',
      ...lignes,
      '',
      `— ${t.appNom} ${t.appNomLatin === t.appNom ? '' : t.appNomLatin}`.trim()
    ].join('\n');
  });

  async partager(): Promise<void> {
    const texte = this.texte();
    const donnees: ShareData = { title: this.i18n.t().partageTitre, text: texte };

    try {
      if (typeof navigator.share === 'function' && (navigator.canShare?.(donnees) ?? true)) {
        await navigator.share(donnees);
        this.afficher('partage');
        return;
      }
    } catch (e: unknown) {
      // L'utilisateur a fermé le menu de partage : ce n'est pas une erreur
      if (e instanceof DOMException && e.name === 'AbortError') return;
    }

    try {
      await navigator.clipboard.writeText(texte);
      this.afficher('copie');
    } catch {
      this.afficher('erreur');
    }
  }

  private afficher(statut: StatutPartage): void {
    this.statut.set(statut);
    clearTimeout(this.minuteur);
    this.minuteur = setTimeout(() => this.statut.set(null), 4000);
  }
}
