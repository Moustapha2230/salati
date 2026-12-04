import { DOCUMENT } from '@angular/common';
import { Injectable, computed, effect, inject } from '@angular/core';
import { SettingsService } from '../settings.service';
import { Direction, Langue } from '../models';
import { TEXTES, Textes } from './textes';

/**
 * Langue de l'interface (français / arabe).
 * La direction (ltr / rtl) est transmise aux composants par la directive
 * « dir » de @angular/cdk/bidi, posée sur la racine de l'application.
 */
@Injectable({ providedIn: 'root' })
export class I18nService {
  private settings = inject(SettingsService);
  private document = inject(DOCUMENT);

  readonly langue = computed<Langue>(() => this.settings.parametres().langue);
  readonly t = computed<Textes>(() => TEXTES[this.langue()]);
  readonly dir = computed<Direction>(() => (this.langue() === 'ar' ? 'rtl' : 'ltr'));
  /** Locale pour Intl (dates) : arabe de Mauritanie avec chiffres latins */
  readonly locale = computed(() => (this.langue() === 'ar' ? 'ar-MR-u-nu-latn' : 'fr-FR'));

  constructor() {
    // <html lang dir> : utile aux lecteurs d'écran, à la césure et aux polices
    effect(() => {
      const html = this.document.documentElement;
      html.lang = this.langue();
      html.dir = this.dir();
    });
  }

  changer(langue: Langue): void {
    this.settings.modifier('langue', langue);
  }
}
