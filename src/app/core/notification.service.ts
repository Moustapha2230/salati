import { Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { SettingsService } from './settings.service';
import { PrayerTimesService } from './prayer-times.service';
import { LocationService } from './location.service';
import { I18nService } from './i18n/i18n.service';
import { ProchainePriere } from './models';

export type EtatPermission = NotificationPermission | 'indisponible';

/** setTimeout n'accepte pas plus de ~24,8 jours ; on ne programme que la prochaine prière */
const DELAI_MAX = 2 ** 31 - 1;

/**
 * Notification à l'heure de chaque prière.
 * Limite : sans serveur de « push », le navigateur ne peut pas réveiller
 * une application complètement fermée. Les notifications fonctionnent tant
 * que l'application est ouverte, même dans un onglet en arrière-plan.
 */
@Injectable({ providedIn: 'root' })
export class NotificationService {
  private settings = inject(SettingsService);
  private prieres = inject(PrayerTimesService);
  private location = inject(LocationService);
  private i18n = inject(I18nService);

  readonly permission = signal<EtatPermission>(
    typeof Notification === 'undefined' ? 'indisponible' : Notification.permission
  );
  readonly actives = computed(() => this.settings.parametres().notifications && this.permission() === 'granted');

  private minuteur: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    // Reprogramme à chaque changement de « prochaine prière » (pas chaque seconde)
    effect(() => {
      const prochaine = this.prieres.prochaine();
      const actives = this.actives();
      untracked(() => this.programmer(actives ? prochaine : null));
    });
  }

  async basculer(): Promise<void> {
    if (this.settings.parametres().notifications) {
      this.settings.modifier('notifications', false);
      return;
    }
    if (this.permission() === 'indisponible') return;
    const reponse = await Notification.requestPermission();
    this.permission.set(reponse);
    if (reponse === 'granted') this.settings.modifier('notifications', true);
  }

  private programmer(prochaine: ProchainePriere | null): void {
    if (this.minuteur !== null) clearTimeout(this.minuteur);
    this.minuteur = null;
    if (!prochaine) return;
    const delai = prochaine.horaire.date.getTime() - Date.now();
    if (delai <= 0 || delai > DELAI_MAX) return;
    this.minuteur = setTimeout(() => void this.afficher(prochaine), delai);
  }

  private async afficher(p: ProchainePriere): Promise<void> {
    const t = this.i18n.t();
    const ar = this.i18n.langue() === 'ar';
    const lieu = this.location.lieu();
    const titre = t.notifTitre(ar ? p.horaire.nomAr : p.horaire.nomFr);
    const options: NotificationOptions = {
      body: t.notifCorps(ar ? lieu.nomAr : lieu.nomFr),
      icon: 'icons/icone.svg',
      tag: `priere-${p.horaire.cle}`,
      lang: this.i18n.langue(),
      dir: this.i18n.dir()
    };
    try {
      // Via le service worker : fonctionne aussi quand l'onglet est en arrière-plan
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) {
        await reg.showNotification(titre, options);
        return;
      }
      new Notification(titre, options);
    } catch {
      // notification impossible (permission retirée entre-temps) : on ignore
    }
  }
}
