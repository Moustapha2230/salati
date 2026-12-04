import { ChangeDetectionStrategy, Component, DestroyRef, Input, inject, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, catchError, debounceTime, distinctUntilChanged, map, merge, of, switchMap, tap } from 'rxjs';
import { GeocodageService, LONGUEUR_MINIMUM, SuggestionVille } from '../../core/geocodage.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { Ville } from '../../core/models';
import { idUnique } from '../../core/outils';

type EtatRecherche = 'repos' | 'recherche' | 'ok' | 'vide' | 'erreur' | 'hors-ligne';

const DELAI = 300; // ms sans frappe avant d'interroger l'API

/**
 * Champ de recherche de ville (monde entier) avec suggestions.
 *  - debounceTime : on attend la fin de la frappe
 *  - switchMap    : une nouvelle frappe annule la requête précédente
 *  - [(ngModel)]  : liaison bidirectionnelle du champ ; le bouton « Rechercher » lance tout de suite
 */
@Component({
  selector: 'app-recherche-ville',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <form class="champ" (ngSubmit)="rechercher()" role="search">
      <label [for]="id">{{ libelle || t().rechercheVille }}</label>
      <div class="ligne">
        <input
          [id]="id"
          name="ville"
          type="search"
          autocomplete="off"
          enterkeyhint="search"
          [attr.aria-describedby]="id + '-aide'"
          [(ngModel)]="texte"
          (ngModelChange)="saisies.next($event)"
        />
        <button type="submit" class="rechercher">{{ t().rechercher }}</button>
      </div>
      <p class="aide" [id]="id + '-aide'">{{ t().rechercheAide }}</p>
    </form>

    <p class="etat" role="status" aria-live="polite">
      @switch (etat()) {
        @case ('recherche') {
          {{ t().rechercheEnCours }}
        }
        @case ('vide') {
          {{ t().rechercheAucun }}
        }
        @case ('erreur') {
          {{ t().rechercheErreur }}
        }
        @case ('hors-ligne') {
          {{ t().rechercheHorsLigne }}
        }
        @case ('ok') {
          <span class="visually-hidden">{{ t().resultats(suggestions().length) }}</span>
        }
      }
    </p>

    @if (etat() === 'ok') {
      <ul class="resultats">
        @for (s of suggestions(); track s.ville.id) {
          <li>
            <button type="button" (click)="choisir(s.ville)">
              <span class="nom">{{ s.ville.nomFr }}</span>
              @if (s.details) {
                <span class="details">{{ s.details }}</span>
              }
            </button>
          </li>
        }
      </ul>
    }
  `,
  styles: `
    :host {
      display: block;
    }
    .ligne {
      display: flex;
      gap: 8px;
    }
    .ligne input {
      flex: 1;
      min-width: 0;
    }
    button.rechercher {
      width: auto;
      flex: none;
      justify-content: center;
      font-weight: 700;
    }
    .aide,
    .etat {
      margin: 4px 0 0;
      font-size: 0.85rem;
      color: var(--texte-doux);
    }
    .etat:empty {
      display: none;
    }
    .resultats {
      list-style: none;
      margin: var(--espace-2) 0 0;
      padding: 0;
      display: grid;
      gap: 4px;
    }
    button {
      width: 100%;
      min-height: 44px;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 4px 10px;
      padding: 8px 12px;
      text-align: start;
      border: 1.5px solid var(--bordure);
      border-radius: var(--rayon-petit);
      background: var(--surface-2);
      cursor: pointer;
    }
    button:hover {
      border-color: var(--accent-lien);
    }
    .nom {
      font-weight: 700;
    }
    .details {
      font-size: 0.85rem;
      color: var(--texte-doux);
    }
  `
})
export class RechercheVilleComponent {
  private geocodage = inject(GeocodageService);
  private i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  protected readonly id = idUnique('recherche-ville');

  /** Libellé du champ (par défaut : « Chercher une ville dans le monde ») — @Input classique */
  @Input() libelle = '';
  readonly choisie = output<Ville>();

  /** Texte du champ, lié par [(ngModel)] */
  protected texte = '';
  protected readonly etat = signal<EtatRecherche>('repos');
  protected readonly suggestions = signal<SuggestionVille[]>([]);

  protected readonly saisies = new Subject<string>();
  private readonly soumissions = new Subject<string>();

  constructor() {
    // Frappe : on attend DELAI ms · Bouton « Rechercher » : immédiat
    merge(this.saisies.pipe(debounceTime(DELAI)), this.soumissions)
      .pipe(
        map((texte) => texte.trim()),
        distinctUntilChanged(),
        tap((texte) => this.etat.set(texte.length < LONGUEUR_MINIMUM ? 'repos' : 'recherche')),
        switchMap((texte) => {
          if (texte.length < LONGUEUR_MINIMUM) return of(null);
          if (typeof navigator !== 'undefined' && navigator.onLine === false) return of('hors-ligne' as const);
          return this.geocodage.rechercher(texte, this.i18n.langue()).pipe(
            // une erreur ne doit pas casser la saisie
            catchError(() => of(navigator.onLine === false ? ('hors-ligne' as const) : ('erreur' as const)))
          );
        }),
        takeUntilDestroyed(inject(DestroyRef))
      )
      .subscribe((resultat) => {
        if (resultat === null) {
          this.suggestions.set([]);
          this.etat.set('repos');
        } else if (typeof resultat === 'string') {
          this.suggestions.set([]);
          this.etat.set(resultat);
        } else {
          this.suggestions.set(resultat);
          this.etat.set(resultat.length ? 'ok' : 'vide');
        }
      });
  }

  protected rechercher(): void {
    this.soumissions.next(this.texte);
  }

  protected choisir(ville: Ville): void {
    this.choisie.emit(ville);
    this.texte = '';
    this.suggestions.set([]);
    this.etat.set('repos');
    this.saisies.next('');
  }
}
