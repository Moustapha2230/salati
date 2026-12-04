import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { I18nService } from '../../core/i18n/i18n.service';
import { ecrireStockage, estObjet, lireStockage } from '../../core/outils';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { BoutonComponent } from '../../shared/ui/bouton.component';

type Objectif = 33 | 99;

interface EtatTasbih {
  objectif: Objectif;
  compte: number;
  tours: number;
}

const CLE = 'salati:tasbih';
const PALIER = 33;

/** Les trois formules du tasbih après la prière (33 fois chacune) */
const FORMULES = [
  { ar: 'سُبْحَانَ ٱللَّهِ', fr: 'Gloire à Allah' },
  { ar: 'ٱلْحَمْدُ لِلَّهِ', fr: 'Louange à Allah' },
  { ar: 'ٱللَّهُ أَكْبَرُ', fr: 'Allah est le plus grand' }
] as const;

function estEtat(v: unknown): v is EtatTasbih {
  return (
    estObjet(v) &&
    (v['objectif'] === 33 || v['objectif'] === 99) &&
    typeof v['compte'] === 'number' &&
    typeof v['tours'] === 'number'
  );
}

/** Perles de cuir disposées en cercle (33 perles) */
const PERLES = Array.from({ length: PALIER }, (_, i) => {
  const a = (i / PALIER) * 2 * Math.PI - Math.PI / 2;
  return { x: 130 * Math.cos(a), y: 130 * Math.sin(a) };
});

@Component({
  selector: 'app-tasbih',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EnTeteComponent, BoutonComponent],
  templateUrl: './tasbih.component.html',
  styleUrl: './tasbih.component.scss'
})
export class TasbihComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  private readonly etat = signal<EtatTasbih>(lireStockage(CLE, estEtat) ?? { objectif: 33, compte: 0, tours: 0 });

  protected readonly objectif = computed(() => this.etat().objectif);
  protected readonly compte = computed(() => this.etat().compte);
  protected readonly tours = computed(() => this.etat().tours);

  /** Position dans le bloc de 33 en cours (pour les perles) */
  protected readonly dansBloc = computed(() => this.compte() % PALIER);
  protected readonly formule = computed(() =>
    this.objectif() === 33 ? FORMULES[0] : FORMULES[Math.min(2, Math.floor(this.compte() / PALIER))]
  );

  protected readonly perles = PERLES;

  /** Frise de triangles : une rangée de 33 par palier, qui se remplit */
  protected readonly rangees = computed(() => Array.from({ length: this.objectif() / PALIER }, (_, r) => r));
  protected readonly triangles = Array.from({ length: PALIER }, (_, i) => i);

  /** Annonce pour les lecteurs d'écran, seulement aux paliers */
  protected readonly annonce = signal('');

  constructor() {
    effect(() => ecrireStockage(CLE, this.etat()));
  }

  protected compter(): void {
    const { objectif, compte, tours } = this.etat();
    const suivant = compte + 1;
    if (suivant >= objectif) {
      this.etat.set({ objectif, compte: 0, tours: tours + 1 });
      this.vibrer([60, 60, 60]);
      this.annonce.set(this.t().tours(tours + 1));
    } else {
      this.etat.set({ objectif, compte: suivant, tours });
      if (suivant % PALIER === 0) {
        this.vibrer(40); // vibration légère à chaque palier
        this.annonce.set(`${suivant} — ${this.formule().fr}`);
      }
    }
  }

  protected choisirObjectif(objectif: Objectif): void {
    this.etat.set({ objectif, compte: 0, tours: 0 });
  }

  protected reinitialiser(): void {
    this.etat.update((e) => ({ ...e, compte: 0, tours: 0 }));
    this.annonce.set('');
  }

  protected remplie(rangee: number, i: number): boolean {
    return rangee * PALIER + i < this.compte();
  }

  private vibrer(motif: number | number[]): void {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) navigator.vibrate(motif);
  }
}
