import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

export type ModePorte = 'fermeture' | 'ouverture' | 'apparition';

/**
 * Porte en bois d'acacia à deux battants (losanges ocre, poignées rondes).
 *  - « fermeture »  : les battants, ouverts vers l'extérieur, se referment
 *  - « ouverture »  : la porte s'ouvre vers l'extérieur et révèle la page
 *  - « apparition » : la porte fermée apparaît en fondu (version courte)
 * L'événement (fini) est émis sur « animationend ».
 */
@Component({
  selector: 'app-porte-acacia',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { 'aria-hidden': 'true' },
  template: `
    <div class="porte fondu-autorise" [class]="mode()" [style.--delai]="delai() + 's'" (animationend)="surFin($event)">
      @for (cote of cotes; track cote) {
        <div class="battant" [class]="cote">
          <svg viewBox="0 0 100 300" preserveAspectRatio="xMidYMid meet" focusable="false">
            <rect x="8" y="10" width="84" height="280" rx="3" class="cadre" />
            <rect x="16" y="18" width="68" height="264" rx="2" class="cadre fin" />
            @for (y of losanges; track y) {
              <path [attr.d]="'M50 ' + (y - 22) + 'L72 ' + y + 'L50 ' + (y + 22) + 'L28 ' + y + 'Z'" class="losange" />
              <path [attr.d]="'M50 ' + (y - 9) + 'L59 ' + y + 'L50 ' + (y + 9) + 'L41 ' + y + 'Z'" class="coeur" />
            }
            @for (y of clous; track y) {
              <circle cx="12" [attr.cy]="y" r="2.2" class="clou" />
              <circle cx="88" [attr.cy]="y" r="2.2" class="clou" />
            }
          </svg>
          <span class="poignee"></span>
        </div>
      }
    </div>
  `,
  styleUrl: './porte-acacia.component.scss'
})
export class PorteAcaciaComponent {
  readonly mode = input.required<ModePorte>();
  /** Délai avant le début de l'animation, en secondes */
  readonly delai = input(0);
  readonly fini = output<void>();

  protected readonly cotes = ['gauche', 'droite'] as const;
  protected readonly losanges = [70, 150, 230];
  protected readonly clous = [30, 110, 190, 270];
  private termine = false;

  protected surFin(e: AnimationEvent): void {
    // on n'écoute que l'animation principale (une seule fois) ; Angular préfixe
    // les noms de @keyframes des composants, d'où « includes »
    if (this.termine || !e.animationName.includes('porte-')) return;
    this.termine = true;
    this.fini.emit();
  }
}
