import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith } from 'rxjs';
import { ContenuService } from '../../core/contenu.service';
import { I18nService } from '../../core/i18n/i18n.service';
import { PrayerTimesService } from '../../core/prayer-times.service';
import { Dhikr } from '../../core/models';
import { EnTeteComponent } from '../../shared/ui/en-tete.component';
import { BoutonComponent } from '../../shared/ui/bouton.component';
import { ArcheNicheComponent } from '../../shared/motifs';

type Moment = 'matin' | 'soir';
type EtatChargement = { etat: 'chargement' } | { etat: 'ok'; adhkar: Dhikr[] } | { etat: 'erreur' };

interface Carte {
  id: string;
  arabe: string;
  traduction: string;
  repetitions: number;
  restant: number;
  source: string;
}

@Component({
  selector: 'app-adhkar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [EnTeteComponent, BoutonComponent, ArcheNicheComponent],
  templateUrl: './adhkar.component.html',
  styleUrl: './adhkar.component.scss'
})
export class AdhkarComponent {
  protected readonly i18n = inject(I18nService);
  protected readonly t = this.i18n.t;
  private prieres = inject(PrayerTimesService);

  protected readonly donnees = toSignal(
    inject(ContenuService).adhkar$.pipe(
      map((adhkar): EtatChargement => ({ etat: 'ok', adhkar })),
      catchError(() => of<EtatChargement>({ etat: 'erreur' })),
      startWith<EtatChargement>({ etat: 'chargement' })
    ),
    { requireSync: true }
  );

  /** Matin jusqu'à Dhuhr, soir à partir de Asr (choix modifiable) */
  protected readonly moment = signal<Moment>(['fajr', 'dhuhr'].includes(this.prieres.moment()) ? 'matin' : 'soir');

  /** Répétitions déjà faites, par carte (clé « moment:id ») */
  private readonly faits = signal<Record<string, number>>({});

  protected readonly cartes = computed<Carte[]>(() => {
    const d = this.donnees();
    if (d.etat !== 'ok') return [];
    const m = this.moment();
    const faits = this.faits();
    return d.adhkar
      .filter((x) => x.moment === m || x.moment === 'les-deux')
      .map((x) => {
        const soir = m === 'soir';
        return {
          id: x.id,
          arabe: soir && x.arabeSoir ? x.arabeSoir : x.arabeMatin,
          traduction: soir && x.traductionSoir ? x.traductionSoir : x.traductionMatin,
          repetitions: x.repetitions,
          restant: Math.max(0, x.repetitions - (faits[`${m}:${x.id}`] ?? 0)),
          source: x.source
        };
      });
  });

  protected choisir(m: Moment): void {
    this.moment.set(m);
  }

  protected compter(c: Carte): void {
    if (c.restant === 0) return;
    const cle = `${this.moment()}:${c.id}`;
    this.faits.update((f) => ({ ...f, [cle]: (f[cle] ?? 0) + 1 }));
    if (c.restant === 1 && 'vibrate' in navigator) navigator.vibrate(30);
  }

  protected reinitialiser(): void {
    const m = this.moment();
    this.faits.update((f) => Object.fromEntries(Object.entries(f).filter(([k]) => !k.startsWith(`${m}:`))));
  }
}
