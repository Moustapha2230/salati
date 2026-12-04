import { Injectable, signal } from '@angular/core';

const CLE_VU = 'salati:splash-vu';

/**
 * Coordonne l'écran d'ouverture et la porte en acacia :
 * la porte se ferme dans le splash, puis s'ouvre AU-DESSUS de l'accueil
 * (elle est rendue par AppComponent, qui survit à la navigation).
 */
@Injectable({ providedIn: 'root' })
export class SplashService {
  readonly porteOuverture = signal(false);

  /** Première ouverture ? → version longue de l'animation */
  premiereFois(): boolean {
    try {
      return localStorage.getItem(CLE_VU) !== '1';
    } catch {
      return true;
    }
  }

  marquerVu(): void {
    try {
      localStorage.setItem(CLE_VU, '1');
    } catch {
      // sans stockage, la version longue sera rejouée : sans gravité
    }
  }
}
