import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const LARGEUR = 3000;

/**
 * Bordure de cuir embossé : pointillés (coutures) et petits triangles.
 * Bandes SVG en haut et en bas, côtés en CSS (couture pointillée).
 */
@Component({
  selector: 'app-bordure-cuir',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg
      class="bande ornement"
      aria-hidden="true"
      focusable="false"
      width="100%"
      [attr.height]="taille()"
      [attr.viewBox]="'0 0 ' + largeur + ' 14'"
      preserveAspectRatio="xMinYMid slice"
    >
      <line
        x1="0"
        y1="3"
        [attr.x2]="largeur"
        y2="3"
        [style.stroke]="couleur()"
        stroke-width="1.6"
        stroke-dasharray="3 4"
      />
      <path [attr.d]="triangles()" [style.fill]="couleur()" />
    </svg>
    <div class="contenu" [style.border-color]="couleur()">
      <ng-content />
    </div>
    <svg
      class="bande bas ornement"
      aria-hidden="true"
      focusable="false"
      width="100%"
      [attr.height]="taille()"
      [attr.viewBox]="'0 0 ' + largeur + ' 14'"
      preserveAspectRatio="xMinYMid slice"
    >
      <line
        x1="0"
        y1="3"
        [attr.x2]="largeur"
        y2="3"
        [style.stroke]="couleur()"
        stroke-width="1.6"
        stroke-dasharray="3 4"
      />
      <path [attr.d]="triangles()" [style.fill]="couleur()" />
    </svg>
  `,
  styles: `
    :host {
      display: block;
    }
    .bande {
      display: block;
      opacity: 0.85;
    }
    .bas {
      transform: scaleY(-1);
    }
    .contenu {
      border-inline: 2px dashed;
      padding: 18px 20px;
      margin-inline: 4px;
    }
  `
})
export class BordureCuirComponent {
  readonly couleur = input('var(--texte-doux)');
  readonly taille = input(14);

  protected readonly largeur = LARGEUR;

  /** Petits triangles pointés vers l'intérieur, alternant grand / petit */
  protected readonly triangles = computed(() => {
    let d = '';
    let grand = true;
    for (let x = 2; x < LARGEUR; x += 12) {
      const h = grand ? 7 : 4;
      d += `M${x} 6L${x + 8} 6L${x + 4} ${6 + h}Z`;
      grand = !grand;
    }
    return d;
  });
}
