import { Dir } from '@angular/cdk/bidi';
import { ChangeDetectionStrategy, Component, ElementRef, inject, viewChild } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter, map } from 'rxjs';
import { I18nService } from './core/i18n/i18n.service';
import { ThemeService } from './core/theme.service';
import { NotificationService } from './core/notification.service';
import { AdhanService } from './core/adhan.service';
import { SplashService } from './core/splash.service';
import { BarreNavigationComponent } from './shared/ui/barre-navigation.component';
import { PorteAcaciaComponent } from './shared/ui/porte-acacia.component';

/**
 * Coquille de l'application.
 * La directive « dir » de @angular/cdk/bidi fournit la direction (ltr / rtl)
 * à tous les composants enfants (service Directionality).
 */
@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Dir, RouterOutlet, BarreNavigationComponent, PorteAcaciaComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly splash = inject(SplashService);
  private router = inject(Router);
  private principal = viewChild.required<ElementRef<HTMLElement>>('principal');

  /** L'écran d'ouverture occupe tout l'écran (pas de barre de navigation) */
  protected readonly pleinEcran = toSignal(
    this.router.events.pipe(
      filter((e): e is NavigationEnd => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects === '/' || e.urlAfterRedirects.startsWith('/?'))
    ),
    { initialValue: true }
  );

  constructor() {
    // Ces services travaillent en tâche de fond (effets) : on les démarre ici
    inject(ThemeService);
    inject(NotificationService);
    inject(AdhanService);
  }

  /** Lien d'évitement : donne le focus au contenu principal */
  protected allerAuContenu(e: Event): void {
    e.preventDefault();
    this.principal().nativeElement.focus();
  }
}
