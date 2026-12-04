import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { FriseOualataComponent } from '../motifs';

/** En-tête de page : frise de Oualata, titre, sous-titre et actions projetées */
@Component({
  selector: 'app-en-tete',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FriseOualataComponent],
  template: `
    <header class="en-tete">
      <app-frise-oualata [hauteur]="16" />
      <div class="texte">
        <div>
          <h1 [class.titre-arabe]="arabe()">{{ titre() }}</h1>
          @if (sousTitre()) {
            <p class="sous-titre">{{ sousTitre() }}</p>
          }
        </div>
        <ng-content />
      </div>
    </header>
  `,
  styles: `
    :host {
      display: block;
      margin-bottom: var(--espace-5);
    }
    .en-tete {
      border-radius: var(--rayon);
      overflow: hidden;
      background: var(--surface);
      border: 1px solid var(--bordure);
    }
    .texte {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: var(--espace-3);
      padding: var(--espace-4) var(--espace-5);
      text-align: start;
    }
    h1 {
      margin: 0;
      color: var(--accent-lien);
    }
    .titre-arabe {
      font-size: clamp(1.8rem, 1.4rem + 1.6vw, 2.4rem);
    }
    .sous-titre {
      margin: 2px 0 0;
      color: var(--texte-doux);
    }
  `
})
export class EnTeteComponent {
  readonly titre = input.required<string>();
  readonly sousTitre = input<string>();
  /** Titre en Amiri (texte arabe) */
  readonly arabe = input(false);
}
