import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { GeocodageService, SuggestionVille, versSuggestions } from './geocodage.service';

describe('GeocodageService', () => {
  it('transforme la réponse Open-Meteo et écarte les lieux sans fuseau', () => {
    const s = versSuggestions({
      results: [
        {
          id: 1,
          name: 'Tunis',
          country: 'Tunisie',
          admin1: 'Tunis',
          latitude: 36.81897,
          longitude: 10.16579,
          timezone: 'Africa/Tunis'
        },
        { id: 2, name: 'Sans fuseau', latitude: 0, longitude: 0 }
      ]
    });
    expect(s.length).toBe(1);
    expect(s[0].ville).toEqual({
      id: 'monde-1',
      nomFr: 'Tunis',
      nomAr: 'Tunis',
      latitude: 36.819,
      longitude: 10.1658,
      fuseau: 'Africa/Tunis'
    });
    expect(s[0].details).toBe('Tunisie'); // la région identique au nom est retirée
    expect(versSuggestions({})).toEqual([]);
  });

  it('interroge l’API sans clé, dans la langue de l’interface', () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    const service = TestBed.inject(GeocodageService);
    const http = TestBed.inject(HttpTestingController);

    let recu: SuggestionVille[] = [];
    service.rechercher(' Paris ', 'ar').subscribe((r) => (recu = r));
    const req = http.expectOne((r) => r.url === 'https://geocoding-api.open-meteo.com/v1/search');
    expect(req.request.params.get('name')).toBe('Paris');
    expect(req.request.params.get('language')).toBe('ar');
    expect(req.request.params.has('apikey')).toBeFalse();
    req.flush({
      results: [{ id: 3, name: 'باريس', country: 'فرنسا', latitude: 48.85, longitude: 2.35, timezone: 'Europe/Paris' }]
    });
    expect(recu[0].ville.fuseau).toBe('Europe/Paris');
    http.verify();
  });
});
