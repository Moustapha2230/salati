import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { catchError, map, of, startWith } from 'rxjs';
import { ContenuService } from '../../core/contenu.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { MarquePage, Sourate } from '../../core/models';
import { ecrireStockage, estObjet, lireStockage } from '../../core/outils';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { BoutonComponent } from '../../shared/ui/bouton.component';
import { BordureCuirComponent, LosangeComponent } from '../../shared/motifs';

type EtatChargement = { etat: 'chargement' } | { etat: 'ok'; sourates: Sourate[] } | { etat: 'erreur' };

const CLE_MARQUE = 'salati:marque-page';
const CLE_TRADUCTION = 'salati:traduction';
const chiffresArabes = new Intl.NumberFormat('ar-u-nu-arab');

function estMarquePage(v: unknown): v is MarquePage {
  return estObjet(v) && typeof v['sourate'] === 'number' && typeof v['verset'] === 'number';
}

/**
 * Lecture du Coran, style « manuscrit de Chinguetti ».
 * La même page sert pour la liste (/coran) et la lecture (/coran/:numero) :
 * le paramètre d'URL arrive directement dans l'input « numero ».
 */
@Component({
  selector: 'app-coran',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, EnTeteComponent, BoutonComponent, BordureCuirComponent, LosangeComponent],
  templateUrl: './coran.component.html',
  styleUrl: './coran.component.scss'
})
export class CoranComponent {
  private router = inject(Router);
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;

  /** Paramètre de route « :numero » (withComponentInputBinding) */
  readonly numero = input<string>();

  protected readonly donnees = toSignal(
    inject(ContenuService).sourates$.pipe(
      map((sourates): EtatChargement => ({ etat: 'ok', sourates })),
      catchError(() => of<EtatChargement>({ etat: 'erreur' })),
      startWith<EtatChargement>({ etat: 'chargement' })
    ),
    { requireSync: true }
  );

  protected readonly sourates = computed(() => {
    const d = this.donnees();
    return d.etat === 'ok' ? d.sourates : [];
  });

  protected readonly selection = computed<Sourate | null>(() => {
    const n = Number(this.numero());
    return this.sourates().find((s) => s.numero === n) ?? null;
  });

  protected readonly voisines = computed(() => {
    const liste = this.sourates();
    const i = liste.findIndex((s) => s === this.selection());
    return { precedente: liste[i - 1] ?? null, suivante: i >= 0 ? (liste[i + 1] ?? null) : null };
  });

  protected readonly marque = signal<MarquePage | null>(lireStockage(CLE_MARQUE, estMarquePage));
  protected readonly traduction = signal<boolean>(
    lireStockage(CLE_TRADUCTION, (v): v is boolean => typeof v === 'boolean') ?? true
  );

  protected numeroArabe(n: number): string {
    return chiffresArabes.format(n);
  }

  protected basculerTraduction(): void {
    this.traduction.update((v) => !v);
    ecrireStockage(CLE_TRADUCTION, this.traduction());
  }

  protected placerMarque(sourate: number, verset: number): void {
    const m = { sourate, verset };
    this.marque.set(m);
    ecrireStockage(CLE_MARQUE, m);
  }

  protected estMarque(sourate: number, verset: number): boolean {
    const m = this.marque();
    return m !== null && m.sourate === sourate && m.verset === verset;
  }

  protected reprendre(): void {
    const m = this.marque();
    if (m) void this.router.navigate(['/coran', m.sourate], { fragment: `v${m.verset}` });
  }
}
