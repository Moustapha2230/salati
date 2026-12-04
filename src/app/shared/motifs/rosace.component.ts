import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Centres des 4 cercles (pétales) : haut, droite, bas, gauche */
const PETALES = [
  { x: 0, y: -36 },
  { x: 36, y: 0 },
  { x: 0, y: 36 },
  { x: -36, y: 0 }
] as const;

/** Couronne de 16 triangles pointés vers l'extérieur */
function couronne(): string {
  let d = '';
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8;
    const b = a + Math.PI / 16;
    const c = a - Math.PI / 16;
    const p = (r: number, ang: number): string =>
      `${(r * Math.sin(ang)).toFixed(2)} ${(-r * Math.cos(ang)).toFixed(2)}`;
    d += `M${p(74, c)}L${p(86, a)}L${p(74, b)}Z`;
  }
  return d;
}

/**
 * Rosace à 4 cercles, inspirée des décors d'argile des ksour.
 * Le pétale d'indice « petaleActif » s'allume (utilisé par la boussole de la Qibla).
 */
@Component({
  selector: 'app-rosace',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <svg [attr.width]="taille()" [attr.height]="taille()" viewBox="-100 -100 200 200" focusable="false">
      <circle r="96" fill="none" [style.stroke]="couleur()" stroke-width="3" />
      <circle
        r="90"
        fill="none"
        [style.stroke]="accent()"
        stroke-width="2"
        stroke-dasharray="1.5 5"
        stroke-linecap="round"
      />
      <path [attr.d]="triangles" [style.fill]="couleur()" />
      <circle r="72" fill="none" [style.stroke]="accent()" stroke-width="1.5" />
      @for (p of petales; track $index) {
        <circle
          class="petale"
          [attr.cx]="p.x"
          [attr.cy]="p.y"
          r="36"
          [class.allume]="petaleActif() === $index"
          [style.fill]="petaleActif() === $index ? couleurActive() : accent()"
          [style.fill-opacity]="petaleActif() === $index ? 0.92 : 0.16"
          [style.stroke]="couleur()"
          stroke-width="2.4"
        />
      }
      <circle r="36" fill="none" [style.stroke]="couleur()" stroke-width="1.2" stroke-dasharray="3 3" />
      <path d="M0 -9L9 0L0 9L-9 0Z" [style.fill]="couleur()" />
      <circle r="3" [style.fill]="accent()" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-block;
      line-height: 0;
    }
    svg {
      display: block;
      max-width: 100%;
      height: auto;
    }
    .petale {
      transition:
        fill 0.3s ease,
        fill-opacity 0.3s ease;
    }
    .allume {
      animation: lueur 1.6s ease-in-out infinite;
    }
    @keyframes lueur {
      50% {
        fill-opacity: 0.7;
      }
    }
  `
})
export class RosaceComponent {
  readonly taille = input(120);
  readonly couleur = input('var(--deco-1)');
  readonly accent = input('var(--deco-3)');
  /** 0 = haut, 1 = droite, 2 = bas, 3 = gauche ; null = aucun */
  readonly petaleActif = input<number | null>(null);
  readonly couleurActive = input('var(--ksar-indigo)');

  protected readonly petales = PETALES;
  protected readonly triangles = couronne();
}
