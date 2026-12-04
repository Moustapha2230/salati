import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject } from '@angular/core';
import { SettingsService } from './settings.service';
import { PrayerTimesService } from './prayer-times.service';
import { Theme } from './models';

/** Couleur de la barre du navigateur (meta theme-color) pour chaque classe */
const COULEUR_BARRE: Record<string, string> = {
  'theme-oualata': '#a8432a',
  'theme-chinguetti': '#7a4a2a',
  'theme-nuit': '#2b1a10',
  'priere-fajr': '#a8432a',
  'priere-dhuhr': '#a8432a',
  'priere-asr': '#a8432a',
  'priere-maghrib': '#8e3822',
  'priere-isha': '#172c50'
};

/**
 * Applique le thème avec UNE classe sur <body>.
 * Les couleurs elles-mêmes sont dans styles/_themes.scss (variables CSS).
 */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  private settings = inject(SettingsService);
  private prieres = inject(PrayerTimesService);
  private document = inject(DOCUMENT);

  readonly theme = computed<Theme>(() => this.settings.parametres().theme);

  /** Classe effective : « theme-nuit », ou « priere-asr » en mode « selon la prière » */
  readonly classe = computed(() =>
    this.theme() === 'priere' ? `priere-${this.prieres.moment()}` : `theme-${this.theme()}`
  );

  constructor() {
    effect(() => {
      const body = this.document.body;
      const classe = this.classe();
      for (const c of Object.keys(COULEUR_BARRE)) body.classList.toggle(c, c === classe);
      this.document
        .querySelector('meta[name="theme-color"]')
        ?.setAttribute('content', COULEUR_BARRE[classe] ?? '#a8432a');
    });
  }

  changer(theme: Theme): void {
    this.settings.modifier('theme', theme);
  }
}
