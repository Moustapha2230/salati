import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18nService } from '../../core/i18n/i18n.service';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { CarteComponent } from '../../shared/ui/carte.component';
import { BoutonComponent } from '../../shared/ui/bouton.component';
import { LosangeComponent } from '../../shared/motifs';

/** Présentation de l'application, sources et confidentialité */
@Component({
  selector: 'app-a-propos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, EnTeteComponent, CarteComponent, BoutonComponent, LosangeComponent],
  template: `
    <app-en-tete [titre]="t().aproposTitre" [sousTitre]="t().aproposSousTitre" />

    <div class="sections">
      <app-carte>
        <p class="nom titre-arabe" lang="ar">{{ t().appNom }}</p>
        <p>{{ t().aproposTexte }}</p>
        <app-losange [separateur]="true" [taille]="16" />
        <h2>{{ t().fonctionsTitre }}</h2>
        <ul>
          @for (f of t().fonctions; track f) {
            <li>{{ f }}</li>
          }
        </ul>
      </app-carte>

      <app-carte [titre]="t().sourcesTitre">
        <ul>
          <li>
            <a href="https://github.com/batoulapps/adhan-js" target="_blank" rel="noopener">adhan-js</a> –
            {{ t().sourceAdhan }}
          </li>
          <li>
            <a href="https://open-meteo.com/en/docs/geocoding-api" target="_blank" rel="noopener">Open-Meteo</a> –
            {{ t().sourceGeocodage }}
          </li>
          <li>
            <a href="https://commons.wikimedia.org/wiki/File:Beautiful_adhan.ogg" target="_blank" rel="noopener"
              >Wikimedia Commons</a
            >
            – {{ t().sourceAudio }}
          </li>
        </ul>
        <p class="aide">{{ t().confidentialite }}</p>
        <a appBouton variante="contour" routerLink="/accueil">{{ t().navPrieres }}</a>
      </app-carte>
    </div>
  `,
  styles: `
    .sections {
      display: grid;
      gap: var(--espace-5);
    }
    @media (min-width: 1100px) {
      .sections {
        grid-template-columns: 1fr 1fr;
        align-items: start;
      }
    }
    .nom {
      margin: 0;
      font-size: 2.6rem;
      color: var(--accent-lien);
      text-align: center;
    }
    h2 {
      font-size: 1.1rem;
      color: var(--accent-lien);
    }
    ul {
      padding-inline-start: 1.2em;
      line-height: 1.7;
    }
    .aide {
      font-size: 0.88rem;
      color: var(--texte-doux);
    }
  `
})
export class AProposComponent {
  protected readonly t = inject(I18nService).t;
}
