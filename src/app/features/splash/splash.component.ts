import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { SplashService } from '../../core/splash.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { PorteAcaciaComponent } from '../../shared/ui/porte-acacia.component';
import { ETOILES, MAISONS, MINARET, MOSQUEE } from './scene-ksar';

/**
 *  long   : première ouverture → la scène du ksar complète (≈ 3,7 s) puis la porte
 *  court  : ouvertures suivantes → la porte seule (≈ 1 s)
 *  reduit : « réduire les animations » activé → simple fondu
 */
type ModeSplash = 'long' | 'court' | 'reduit';

@Component({
  selector: 'app-splash',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PorteAcaciaComponent],
  templateUrl: './splash.component.html',
  styleUrl: './splash.component.scss'
})
export class SplashComponent {
  private router = inject(Router);
  private splash = inject(SplashService);
  protected readonly i18n = inject(I18nService);

  protected readonly mode = signal<ModeSplash>(this.choisirMode());
  /** Écran en largeur → la scène remplit tout ; en hauteur → elle se pose en bas */
  private readonly paysage = typeof window !== 'undefined' && window.innerWidth / window.innerHeight > 4 / 3;
  protected readonly cadrage = this.paysage ? 'xMidYMax slice' : 'xMidYMax meet';
  /** En portrait, on retire les marges latérales et on ajoute du ciel : la scène est plus grande */
  protected readonly viewBox = this.paysage ? '0 0 400 300' : '18 40 364 260';

  protected readonly maisons = MAISONS;
  protected readonly minaret = MINARET;
  protected readonly mosquee = MOSQUEE;
  protected readonly etoiles = ETOILES;

  private parti = false;

  /** La porte est fermée : on navigue, puis AppComponent l'ouvre sur l'accueil */
  protected porteFermee(): void {
    this.terminer(true);
  }

  /** Fin du fondu (mode « reduit ») */
  protected surAnimationFin(e: AnimationEvent): void {
    if (this.mode() === 'reduit' && e.animationName.includes('splash-sortie')) this.terminer(false);
  }

  protected passer(): void {
    this.terminer(false);
  }

  private terminer(avecPorte: boolean): void {
    if (this.parti) return;
    this.parti = true;
    this.splash.marquerVu();
    if (avecPorte) this.splash.porteOuverture.set(true);
    void this.router.navigate(['/accueil'], { replaceUrl: true });
  }

  private choisirMode(): ModeSplash {
    const reduit = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduit) return 'reduit';
    return this.splash.premiereFois() ? 'long' : 'court';
  }
}
