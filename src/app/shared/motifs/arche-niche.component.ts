import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  input,
  signal
} from '@angular/core';

/**
 * Arche de niche peinte, pour encadrer une carte.
 * Le tracé est recalculé en pixels réels (ResizeObserver) : l'arche garde
 * une forme juste, quelle que soit la largeur de la carte.
 */
@Component({
  selector: 'app-arche-niche',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (largeur() > 0) {
      <svg
        class="arche"
        aria-hidden="true"
        focusable="false"
        [attr.viewBox]="'0 0 ' + largeur() + ' ' + hauteur()"
        [attr.width]="largeur()"
        [attr.height]="hauteur()"
      >
        <path [attr.d]="contour()" [style.fill]="fond()" [style.stroke]="couleur()" stroke-width="3" />
        <path
          [attr.d]="interieur()"
          fill="none"
          [style.stroke]="accent()"
          stroke-width="1.8"
          stroke-dasharray="0.1 6"
          stroke-linecap="round"
        />
        <path [attr.d]="sommet()" [style.fill]="couleur()" />
      </svg>
    }
    <div class="contenu" [style.padding-top.px]="marge()">
      <ng-content />
    </div>
  `,
  styles: `
    :host {
      display: block;
      position: relative;
    }
    .arche {
      position: absolute;
      inset: 0;
      overflow: visible;
    }
    .contenu {
      position: relative;
      padding: 0 22px 22px;
    }
  `
})
export class ArcheNicheComponent {
  readonly couleur = input('var(--deco-1)');
  readonly accent = input('var(--deco-3)');
  readonly fond = input('var(--surface)');
  /** Hauteur maximale de l'arc, en pixels */
  readonly hauteurArc = input(64);

  protected readonly largeur = signal(0);
  protected readonly hauteur = signal(0);

  private readonly s = 1.5; // demi-épaisseur du trait
  private readonly ry = computed(() => Math.min((this.largeur() - 2 * this.s) * 0.3, this.hauteurArc()));

  protected readonly marge = computed(() => Math.round(this.ry() * 0.55) + 22);

  protected readonly contour = computed(() => {
    const { s } = this;
    const W = this.largeur();
    const H = this.hauteur();
    const rx = (W - 2 * s) / 2;
    const ry = this.ry();
    return `M${s} ${H - s}V${s + ry}A${rx} ${ry} 0 0 1 ${W - s} ${s + ry}V${H - s}Z`;
  });

  /** Filet intérieur en pointillés, comme un trait peint à la main */
  protected readonly interieur = computed(() => {
    const i = 9;
    const W = this.largeur();
    const H = this.hauteur();
    const rx = (W - 2 * i) / 2;
    const ry = Math.max(4, this.ry() - (i - this.s));
    return `M${i} ${H - i}V${this.s + this.ry()}A${rx} ${ry} 0 0 1 ${W - i} ${this.s + this.ry()}V${H - i}`;
  });

  /** Petit losange au sommet de l'arche */
  protected readonly sommet = computed(() => {
    const x = this.largeur() / 2;
    return `M${x} ${-6}l6 8l-6 8l-6-8Z`;
  });

  constructor() {
    const hote = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);
    afterNextRender(() => {
      const mesurer = (): void => {
        this.largeur.set(hote.clientWidth);
        this.hauteur.set(hote.clientHeight);
      };
      mesurer();
      if (typeof ResizeObserver === 'undefined') return;
      const obs = new ResizeObserver(mesurer);
      obs.observe(hote);
      destroyRef.onDestroy(() => obs.disconnect());
    });
  }
}
