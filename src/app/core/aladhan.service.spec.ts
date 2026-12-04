import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AladhanService, ReponseAladhan, convertir } from './aladhan.service';
import { Lieu } from './models';

const NOUAKCHOTT: Lieu = {
  nomFr: 'Nouakchott',
  nomAr: 'نواكشوط',
  latitude: 18.0858,
  longitude: -15.9785,
  fuseau: 'Africa/Nouakchott'
};

const REPONSE: ReponseAladhan = {
  code: 200,
  status: 'OK',
  data: {
    timings: {
      Fajr: '2026-11-30T06:02:00+00:00',
      Sunrise: '2026-11-30T07:18:00+00:00',
      Dhuhr: '2026-11-30T12:58:00+00:00',
      Asr: '2026-11-30T16:01:00+00:00',
      Sunset: '2026-11-30T18:37:00+00:00',
      Maghrib: '2026-11-30T18:37:00+00:00',
      Isha: '2026-11-30T19:39:00+00:00'
    },
    date: {
      readable: '30 Nov 2026',
      gregorian: { date: '30-11-2026' },
      hijri: { day: '20', year: '1448', month: { number: 6, en: 'Jumādá al-ākhirah', ar: 'جُمادى الآخرة' } }
    },
    meta: { method: { id: 3, name: 'Muslim World League' } }
  }
};

describe('AladhanService', () => {
  it('convertit le JSON de l’API en 6 horaires dans le fuseau du lieu', () => {
    const r = convertir(REPONSE, NOUAKCHOTT);
    expect(r.horaires.map((h) => h.cle)).toEqual(['fajr', 'chourouq', 'dhuhr', 'asr', 'maghrib', 'isha']);
    expect(r.horaires[0].heure).toBe('06:02');
    expect(r.horaires[5].heure).toBe('19:39');
    expect(r.horaires[1].estPriere).toBeFalse();
    expect(r.methodeApi).toBe('Muslim World League');
    expect(r.hijri).toEqual(jasmine.objectContaining({ jour: 20, mois: 6, annee: 1448 }));
  });

  it('envoie la méthode, l’école et le lieu à l’API', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(AladhanService);
    const http = TestBed.inject(HttpTestingController);
    const zero = { fajr: 0, chourouq: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };

    let heureFajr = '';
    service
      .horaires(
        NOUAKCHOTT,
        { annee: 2026, mois: 11, jour: 30 },
        { methode: 'Egyptian', ecole: 'hanafite', ajustements: zero }
      )
      .subscribe((r) => (heureFajr = r.horaires[0].heure));

    const req = http.expectOne((r) => r.url === 'https://api.aladhan.com/v1/timings/30-11-2026');
    expect(req.request.params.get('method')).toBe('5');
    expect(req.request.params.get('school')).toBe('1');
    expect(req.request.params.get('latitude')).toBe('18.0858');
    req.flush(REPONSE);
    expect(heureFajr).toBe('06:02');
    http.verify();
  });
});
