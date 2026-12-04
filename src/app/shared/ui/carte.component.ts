import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { idUnique } from '../../core/outils';

/** Carte de contenu : surface claire, coins arrondis, titre facultatif */
@Component({
  selector: 'app-carte',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="carte" [attr.aria-labelledby]="titre() ? id : null">
      @if (titre()) {
        <h2 class="titre" [id]="id">{{ titre() }}</h2>
      }
      <ng-content />
    </section>
  `,
  styles: `
    :host {
      display: block;
    }
    .carte {
      background: var(--surface);
      border: 1px solid var(--bordure);
      border-radius: var(--rayon);
      box-shadow: var(--ombre);
      padding: var(--espace-5);
      transition: background-color 0.6s ease;
    }
    .titre {
      font-size: 1.1rem;
      color: var(--accent-lien);
    }
  `
})
export class CarteComponent {
  readonly titre = input<string>();
  protected readonly id = idUnique('carte');
}
