import { ChangeDetectionStrategy, Component, DestroyRef, computed, inject, signal } from '@angular/core';
import { PrayerTimesService } from '../../core/prayer-times.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { ecartAngle, normaliserAngle } from '../../core/outils';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { BoutonComponent } from '../../shared/ui/bouton.component';
import { CarteComponent } from '../../shared/ui/carte.component';
import { RosaceComponent } from '../../shared/motifs';

type EtatBoussole = 'inactive' | 'attente' | 'active' | 'indisponible' | 'refusee';

/** Extensions non standard : Safari iOS (cap boussole et permission) */
interface EvenementOrientation extends DeviceOrientationEvent {
  webkitCompassHeading?: number;
}
interface ConstructeurOrientationIOS {
  requestPermission?: () => Promise<'granted' | 'denied'>;
}

/** Tolérance pour considérer que l'on fait face à la Qibla */
const TOLERANCE = 5;

@Component({
  selector: 'app-qibla',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EnTeteComponent, BoutonComponent, CarteComponent, RosaceComponent],
  templateUrl: './qibla.component.html',
  styleUrl: './qibla.component.scss'
})
export class QiblaComponent {
  protected readonly prieres = inject(PrayerTimesService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly etat = signal<EtatBoussole>('inactive');
  /** Cap du téléphone (0 = nord), null tant que le capteur n'a rien donné */
  protected readonly cap = signal<number | null>(null);

  protected readonly ecart = computed(() => {
    const cap = this.cap();
    return cap === null ? null : ecartAngle(this.prieres.qibla(), cap);
  });
  protected readonly aligne = computed(() => {
    const e = this.ecart();
    return e !== null && Math.abs(e) <= TOLERANCE;
  });

  // Angles « déroulés » : évitent un tour complet quand on passe de 359° à 0°
  private rosaceDeroulee = 0;
  private cadranDeroule = 0;

  /** Rotation de la rosace : son pétale du haut pointe vers la Qibla */
  protected readonly rotationRosace = computed(() => {
    const cible = this.ecart() ?? this.prieres.qibla();
    this.rosaceDeroulee += ecartAngle(cible, this.rosaceDeroulee);
    return this.rosaceDeroulee;
  });

  /** Rotation du cadran : le « N » pointe vers le vrai nord */
  protected readonly rotationCadran = computed(() => {
    const cible = -(this.cap() ?? 0);
    this.cadranDeroule += ecartAngle(cible, this.cadranDeroule);
    return this.cadranDeroule;
  });

  protected readonly graduations = Array.from({ length: 36 }, (_, i) => i * 10);

  private ecouteur: ((e: Event) => void) | null = null;
  private nomEvenement: 'deviceorientationabsolute' | 'deviceorientation' = 'deviceorientation';
  private minuteur: ReturnType<typeof setTimeout> | null = null;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.arreter());
  }

  /** Doit être appelé par un clic : iOS exige un geste de l'utilisateur */
  async activer(): Promise<void> {
    if (typeof window === 'undefined' || !('DeviceOrientationEvent' in window)) {
      this.etat.set('indisponible');
      return;
    }
    const ios = DeviceOrientationEvent as unknown as ConstructeurOrientationIOS;
    if (typeof ios.requestPermission === 'function') {
      try {
        if ((await ios.requestPermission()) !== 'granted') {
          this.etat.set('refusee');
          return;
        }
      } catch {
        this.etat.set('refusee');
        return;
      }
    }

    this.etat.set('attente');
    this.nomEvenement = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    this.ecouteur = (e: Event) => this.lire(e as EvenementOrientation);
    window.addEventListener(this.nomEvenement, this.ecouteur);

    // Sans mesure au bout de 3 s : pas de capteur (ordinateur, par exemple)
    this.minuteur = setTimeout(() => {
      if (this.cap() === null) {
        this.arreter();
        this.etat.set('indisponible');
      }
    }, 3000);
  }

  private lire(e: EvenementOrientation): void {
    let cap: number | null = null;
    if (typeof e.webkitCompassHeading === 'number') {
      cap = e.webkitCompassHeading; // iOS : déjà par rapport au nord
    } else if (e.alpha !== null && (e.absolute || this.nomEvenement === 'deviceorientationabsolute')) {
      cap = 360 - e.alpha; // alpha tourne dans le sens inverse des aiguilles d'une montre
    }
    if (cap === null) return;
    cap = normaliserAngle(cap + (screen.orientation?.angle ?? 0));

    // Lissage léger : l'aiguille ne tremble pas
    const precedent = this.cap();
    this.cap.set(precedent === null ? cap : normaliserAngle(precedent + ecartAngle(cap, precedent) * 0.25));
    this.etat.set('active');
  }

  private arreter(): void {
    if (this.ecouteur) window.removeEventListener(this.nomEvenement, this.ecouteur);
    this.ecouteur = null;
    if (this.minuteur !== null) clearTimeout(this.minuteur);
  }
}
