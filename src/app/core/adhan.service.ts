import { DestroyRef, Injectable, computed, effect, inject, signal, untracked } from '@angular/core';
import { SettingsService } from './settings.service';
import { PrayerTimesService } from './prayer-times.service';
import { LocationService } from './location.service';
import { ClePriere } from './models';

/** Un onglet en arrière-plan ne « tique » parfois qu'une fois par minute */
const FENETRE_MS = 2 * 60 * 1000;
const FICHIER = 'audio/adhan.mp3';

/**
 * Appel à la prière (adhan) joué à l'heure de chaque prière choisie.
 *
 * Règle d'autoplay des navigateurs : une page ne peut PAS lancer un son
 * tant que l'utilisateur n'a pas interagi avec elle (clic, touche…).
 * On « déverrouille » donc l'audio lors d'un clic (activation, bouton « Écouter »,
 * bandeau « Activer le son »). Si la lecture est quand même refusée,
 * le signal `bloque` passe à true et l'accueil propose un bouton.
 */
@Injectable({ providedIn: 'root' })
export class AdhanService {
  private settings = inject(SettingsService);
  private prieres = inject(PrayerTimesService);
  private location = inject(LocationService);

  readonly actif = computed(() => this.settings.parametres().adhanSon);
  readonly volume = computed(() => this.settings.parametres().adhanVolume);
  readonly enLecture = signal(false);
  readonly bloque = signal(false);

  private audio: HTMLAudioElement | null = null;
  private dejaJoues = new Set<string>();

  constructor() {
    // « courante » ne change qu'au début de chaque prière (pas chaque seconde)
    effect(() => {
      const courante = this.prieres.courante();
      if (!courante) return;
      untracked(() => this.verifier(courante));
    });
    // Le volume s'applique en direct, même pendant la lecture
    effect(() => {
      const v = this.volume();
      if (this.audio) this.audio.volume = v;
    });
    inject(DestroyRef).onDestroy(() => this.arreter());
  }

  /** Clic sur l'interrupteur (c'est une interaction : on en profite pour déverrouiller) */
  basculer(): void {
    const actif = !this.actif();
    this.settings.modifier('adhanSon', actif);
    if (actif) this.deverrouiller();
    else this.arreter();
  }

  changerVolume(v: number): void {
    this.settings.modifier('adhanVolume', Math.min(1, Math.max(0, v)));
  }

  /** Lecture depuis le début. Appelée par un clic, elle débloque aussi l'autoplay. */
  jouer(): void {
    const audio = this.lecteur();
    audio.currentTime = 0;
    audio.muted = false;
    audio.volume = this.volume();
    audio
      .play()
      .then(() => {
        this.bloque.set(false);
        this.enLecture.set(true);
      })
      .catch((erreur: unknown) => {
        // NotAllowedError = pas encore d'interaction de l'utilisateur
        this.bloque.set(erreur instanceof DOMException && erreur.name === 'NotAllowedError');
        this.enLecture.set(false);
      });
  }

  arreter(): void {
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    this.enLecture.set(false);
    this.bloque.set(false);
  }

  private verifier(cle: ClePriere): void {
    const p = this.settings.parametres();
    if (!p.adhanSon || !p.adhanPrieres[cle]) return;
    const horaire = this.prieres.horaires().find((h) => h.cle === cle);
    if (!horaire) return;
    const ecart = Date.now() - horaire.date.getTime();
    // À l'ouverture de l'application en pleine journée, on ne rejoue pas une prière passée
    if (ecart < 0 || ecart > FENETRE_MS) return;
    const id = `${this.prieres.jour()}|${this.location.lieu().latitude},${this.location.lieu().longitude}|${cle}`;
    if (this.dejaJoues.has(id)) return;
    this.dejaJoues.add(id);
    this.jouer();
  }

  /** Lecture muette et immédiatement stoppée : le navigateur autorise ensuite le son */
  private deverrouiller(): void {
    const audio = this.lecteur();
    audio.muted = true;
    audio
      .play()
      .then(() => {
        audio.pause();
        audio.currentTime = 0;
        audio.muted = false;
      })
      .catch(() => {
        audio.muted = false;
      });
  }

  private lecteur(): HTMLAudioElement {
    if (!this.audio) {
      this.audio = new Audio(FICHIER);
      this.audio.preload = 'auto';
      this.audio.addEventListener('ended', () => this.enLecture.set(false));
    }
    return this.audio;
  }
}
