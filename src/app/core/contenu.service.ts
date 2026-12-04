import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, shareReplay } from 'rxjs';
import { Dhikr, Sourate } from './models';

/**
 * Données locales (dossier public/data), mises en cache par le service worker :
 * elles restent disponibles hors ligne.
 */
@Injectable({ providedIn: 'root' })
export class ContenuService {
  private http = inject(HttpClient);

  readonly sourates$: Observable<Sourate[]> = this.http
    .get<Sourate[]>('data/sourates.json')
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));

  readonly adhkar$: Observable<Dhikr[]> = this.http
    .get<Dhikr[]>('data/adhkar.json')
    .pipe(shareReplay({ bufferSize: 1, refCount: false }));
}
