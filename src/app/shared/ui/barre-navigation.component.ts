import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { FriseOualataComponent, LosangeComponent } from '../motifs';

type Icone =
  | 'prieres'
  | 'qibla'
  | 'coran'
  | 'tasbih'
  | 'adhkar'
  | 'calendrier'
  | 'ramadan'
  | 'comparer'
  | 'apropos'
  | 'parametres';

interface Lien {
  chemin: string;
  libelle: string;
  icone: Icone;
  /** Visible seulement sur grand écran (la barre du bas garde 5 entrées ; sur téléphone,
   *  ces pages sont proposées dans « Aller plus loin » sur l'accueil) */
  bureauSeul?: boolean;
}

/**
 * Navigation principale :
 *  - téléphone : barre en bas (fond acacia, icônes ocre)
 *  - ordinateur : barre latérale (côté « début de ligne » : à droite en arabe)
 */
@Component({
  selector: 'app-barre-navigation',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, RouterLinkActive, FriseOualataComponent, LosangeComponent],
  templateUrl: './barre-navigation.component.html',
  styleUrl: './barre-navigation.component.scss'
})
export class BarreNavigationComponent {
  protected readonly i18n = inject(I18nService);

  protected readonly liens = computed<Lien[]>(() => {
    const t = this.i18n.t();
    return [
      { chemin: '/accueil', libelle: t.navPrieres, icone: 'prieres' },
      { chemin: '/qibla', libelle: t.navQibla, icone: 'qibla' },
      { chemin: '/coran', libelle: t.navCoran, icone: 'coran' },
      { chemin: '/tasbih', libelle: t.navTasbih, icone: 'tasbih' },
      { chemin: '/adhkar', libelle: t.navAdhkar, icone: 'adhkar', bureauSeul: true },
      { chemin: '/calendrier', libelle: t.navCalendrier, icone: 'calendrier', bureauSeul: true },
      { chemin: '/ramadan', libelle: t.navRamadan, icone: 'ramadan', bureauSeul: true },
      { chemin: '/comparer', libelle: t.navComparer, icone: 'comparer', bureauSeul: true },
      { chemin: '/parametres', libelle: t.navParametres, icone: 'parametres' },
      { chemin: '/a-propos', libelle: t.navAPropos, icone: 'apropos', bureauSeul: true }
    ];
  });
}
