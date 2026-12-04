import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { PrayerTimesService } from '../../core/prayer-times.service';
import { LocationService, lieuDeVille } from '../../core/location.service';
import { SettingsService } from '../../core/settings.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { Horaire, Ville } from '../../core/models';
import { VILLES } from '../../core/donnees';
import { cleJour } from '../../core/outils';
import { ecartMinutes, jourDepuisCle } from '../../core/calcul';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { CarteComponent } from '../../shared/ui/carte.component';
import { BoutonComponent } from '../../shared/ui/bouton.component';
import { RechercheVilleComponent } from '../../shared/ui/recherche-ville.component';

interface LigneComparaison {
  horaire: Horaire;
  heureB: string;
  ecart: number;
}

/** Horaires du jour de deux villes, côte à côte, avec l'écart réel en minutes */
@Component({
  selector: 'app-comparer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EnTeteComponent, CarteComponent, BoutonComponent, RechercheVilleComponent],
  templateUrl: './comparer.component.html',
  styleUrl: './comparer.component.scss'
})
export class ComparerComponent {
  private prieres = inject(PrayerTimesService);
  private location = inject(LocationService);
  private settings = inject(SettingsService);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  protected readonly villesMauritanie = VILLES;
  protected readonly favoris = computed(() =>
    this.settings.parametres().favoris.filter((f) => !VILLES.some((v) => v.id === f.id))
  );
  /** Villes trouvées par la recherche pendant cette visite */
  protected readonly autres = signal<Ville[]>([]);

  protected readonly villeA = signal<Ville>(this.location.ville());
  protected readonly villeB = signal<Ville>(
    this.settings.parametres().favoris.find((f) => f.id !== this.location.ville().id) ??
      VILLES.find((v) => v.id !== this.location.ville().id) ??
      VILLES[0]
  );
  /** Colonne pour laquelle la recherche est ouverte */
  protected readonly recherche = signal<'a' | 'b' | null>(null);

  protected nom(v: Ville): string {
    return this.i18n.langue() === 'ar' ? v.nomAr : v.nomFr;
  }

  private horairesDuJour(v: Ville): Horaire[] {
    const lieu = lieuDeVille(v);
    // « aujourd'hui » dans le fuseau de chaque ville
    this.prieres.jour(); // dépendance : recalcul à minuit
    const jour = jourDepuisCle(cleJour(new Date(), lieu.fuseau));
    return this.prieres.horairesDe(lieu, jour);
  }

  protected readonly lignes = computed<LigneComparaison[]>(() => {
    const a = this.horairesDuJour(this.villeA());
    const b = this.horairesDuJour(this.villeB());
    return a.map((h, i) => ({ horaire: h, heureB: b[i].heure, ecart: ecartMinutes(h.date, b[i].date) }));
  });

  protected surChoix(colonne: 'a' | 'b', e: Event): void {
    const valeur = (e.target as HTMLSelectElement).value;
    if (valeur === '__recherche') {
      this.recherche.set(colonne);
      return;
    }
    const tout = [...VILLES, ...this.settings.parametres().favoris, ...this.autres(), this.villeA(), this.villeB()];
    const ville = tout.find((v) => v.id === valeur);
    if (ville) (colonne === 'a' ? this.villeA : this.villeB).set(ville);
  }

  protected surRecherche(ville: Ville): void {
    const colonne = this.recherche();
    if (!colonne) return;
    if (![...VILLES, ...this.favoris(), ...this.autres()].some((v) => v.id === ville.id)) {
      this.autres.update((l) => [...l, ville]);
    }
    (colonne === 'a' ? this.villeA : this.villeB).set(ville);
    this.recherche.set(null);
  }

  protected inverser(): void {
    const a = this.villeA();
    this.villeA.set(this.villeB());
    this.villeB.set(a);
  }

  /** Les villes à proposer qui ne sont dans aucun groupe (ex. ville choisie hors liste) */
  protected readonly horsListe = computed(() => {
    const connues = new Set([...VILLES, ...this.favoris(), ...this.autres()].map((v) => v.id));
    const extra = [this.villeA(), this.villeB()].filter((v) => !connues.has(v.id));
    return extra.filter((v, i) => extra.findIndex((x) => x.id === v.id) === i);
  });
}
