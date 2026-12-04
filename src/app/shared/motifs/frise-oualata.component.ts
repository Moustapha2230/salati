import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/** Largeur « virtuelle » de la frise : l'excédent est rogné (preserveAspectRatio slice) */
const LARGEUR = 3000;
const DENT = 16;

/**
 * Frise de triangles en dents de scie, rouge et blanc, comme les murs peints de Oualata.
 * Astuce : une très longue frise dans un viewBox fixe + « slice » → les triangles
 * gardent leur forme quelle que soit la largeur de l'écran (aucun motif étiré).
 */
@Component({
  selector: 'app-frise-oualata',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true', class: 'ornement' },
  template: `
    <svg
      width="100%"
      [attr.height]="hauteur()"
      [attr.viewBox]="'0 0 ' + largeur + ' 20'"
      preserveAspectRatio="xMinYMid slice"
      focusable="false"
      [style.transform]="inverse() ? 'scaleY(-1)' : null"
    >
      <rect [attr.width]="largeur" height="20" [style.fill]="fond()" />
      <rect [attr.width]="largeur" height="2.5" [style.fill]="couleur()" />
      <path [attr.d]="dents()" [style.fill]="couleur()" />
      <path [attr.d]="losanges()" [style.fill]="ligne()" />
      <rect y="17" [attr.width]="largeur" height="3" [style.fill]="ligne()" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
      line-height: 0;
    }
    svg {
      display: block;
    }
  `
})
export class FriseOualataComponent {
  /** Couleur des triangles (rouge latérite par défaut) */
  readonly couleur = input('var(--deco-1)');
  /** Couleur du fond (blanc de chaux par défaut) */
  readonly fond = input('var(--deco-2)');
  /** Couleur du filet et des petits losanges (ocre) */
  readonly ligne = input('var(--deco-3)');
  /** Hauteur en pixels */
  readonly hauteur = input(18);
  /** Triangles pointés vers le bas (pour un pied de page) */
  readonly inverse = input(false);

  protected readonly largeur = LARGEUR;

  protected readonly dents = computed(() => {
    let d = '';
    for (let x = 0; x < LARGEUR; x += DENT) d += `M${x} 15L${x + DENT / 2} 3.5L${x + DENT} 15Z`;
    return d;
  });

  /** Petits losanges ocre dans les creux blancs entre les dents */
  protected readonly losanges = computed(() => {
    let d = '';
    for (let x = DENT; x < LARGEUR; x += DENT) d += `M${x} 4.5l2 2.2l-2 2.2l-2-2.2Z`;
    return d;
  });
}
