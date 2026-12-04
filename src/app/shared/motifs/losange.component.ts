import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Losange emboîté (contour indigo, cœur ocre).
 * Avec [separateur]="true", deux filets l'entourent : séparateur de sections.
 */
@Component({
  selector: 'app-losange',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', '[class.separateur]': 'separateur()' },
  template: `
    <svg [attr.width]="taille()" [attr.height]="taille()" viewBox="0 0 40 40" focusable="false">
      <path d="M20 2L38 20L20 38L2 20Z" fill="none" [style.stroke]="contour()" stroke-width="2.2" />
      <path d="M20 9L31 20L20 31L9 20Z" fill="none" [style.stroke]="contour()" stroke-width="1.4" />
      <path d="M20 14L26 20L20 26L14 20Z" [style.fill]="coeur()" />
      <circle cx="20" cy="2.5" r="1.6" [style.fill]="coeur()" />
      <circle cx="20" cy="37.5" r="1.6" [style.fill]="coeur()" />
    </svg>
  `,
  styles: `
    :host {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      line-height: 0;
    }
    :host(.separateur) {
      display: flex;
      gap: 12px;
      margin: 20px 0;
    }
    :host(.separateur)::before,
    :host(.separateur)::after {
      content: '';
      flex: 1;
      height: 1.5px;
      background: linear-gradient(to var(--fin, right), transparent, var(--deco-3));
    }
    :host(.separateur)::after {
      background: linear-gradient(to var(--fin, right), var(--deco-3), transparent);
    }
    svg {
      flex: none;
    }
  `
})
export class LosangeComponent {
  readonly taille = input(22);
  readonly contour = input('var(--deco-4)');
  readonly coeur = input('var(--deco-3)');
  readonly separateur = input(false);
}
