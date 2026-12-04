import { Injectable, computed, inject, signal } from '@angular/core';
import { SettingsService } from './settings.service';
import { Lieu, Ville } from './models';
import { VILLES } from './donnees';

export type EtatLocalisation = 'repos' | 'en-cours' | 'erreur';

/** Transforme une ville en lieu de calcul */
export function lieuDeVille(v: Ville): Lieu {
  return { id: v.id, nomFr: v.nomFr, nomAr: v.nomAr, latitude: v.latitude, longitude: v.longitude, fuseau: v.fuseau };
}

/**
 * Le lieu des calculs, par ordre de priorité :
 *  1. la position du téléphone (GPS)
 *  2. une ville trouvée par la recherche mondiale
 *  3. une des villes pré-réglées de Mauritanie
 */
@Injectable({ providedIn: 'root' })
export class LocationService {
  private settings = inject(SettingsService);

  readonly villes: readonly Ville[] = VILLES;
  readonly etat = signal<EtatLocalisation>('repos');

  readonly ville = computed<Ville>(() => {
    const p = this.settings.parametres();
    return p.villeMonde ?? VILLES.find((v) => v.id === p.villeId) ?? VILLES[0];
  });

  readonly lieu = computed<Lieu>(() => {
    const position = this.settings.parametres().position;
    if (position) {
      return { ...position, nomFr: 'Ma position', nomAr: 'موقعي' };
    }
    return lieuDeVille(this.ville());
  });

  readonly gpsActif = computed(() => this.settings.parametres().position !== null);
  /** Une ville hors de la liste pré-réglée est-elle choisie ? */
  readonly villeMondeActive = computed(() => !this.gpsActif() && this.settings.parametres().villeMonde !== null);

  /** Choisit une ville pré-réglée (par identifiant) */
  choisirVille(id: string): void {
    this.settings.parametres.update((p) => ({ ...p, villeId: id, villeMonde: null, position: null }));
    this.etat.set('repos');
  }

  /** Choisit n'importe quelle ville (pré-réglée, favorite ou trouvée par la recherche) */
  choisir(ville: Ville): void {
    if (VILLES.some((v) => v.id === ville.id)) {
      this.choisirVille(ville.id);
      return;
    }
    this.settings.parametres.update((p) => ({ ...p, villeMonde: ville, position: null }));
    this.etat.set('repos');
  }

  /** Demande la position au navigateur (l'utilisateur doit accepter) */
  localiser(): void {
    if (!('geolocation' in navigator)) {
      this.etat.set('erreur');
      return;
    }
    this.etat.set('en-cours');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.settings.modifier('position', {
          latitude: Math.round(pos.coords.latitude * 1e4) / 1e4,
          longitude: Math.round(pos.coords.longitude * 1e4) / 1e4,
          // le fuseau de l'appareil est celui de l'endroit où l'on se trouve
          fuseau: Intl.DateTimeFormat().resolvedOptions().timeZone
        });
        this.etat.set('repos');
      },
      () => this.etat.set('erreur'),
      { enableHighAccuracy: false, timeout: 15000, maximumAge: 10 * 60 * 1000 }
    );
  }
}
