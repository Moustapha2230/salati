import { FAVORIS_MAX, estVille, fusionnerParametres, parametresParDefaut } from './settings.service';
import { Ville } from './models';

const TUNIS: Ville = {
  id: 'monde-2464470',
  nomFr: 'Tunis',
  nomAr: 'Tunis',
  latitude: 36.819,
  longitude: 10.1658,
  fuseau: 'Africa/Tunis'
};

describe('réglages', () => {
  it('reprend les valeurs par défaut si le stockage est vide ou abîmé', () => {
    expect(fusionnerParametres(null)).toEqual(parametresParDefaut());
    expect(fusionnerParametres('n’importe quoi')).toEqual(parametresParDefaut());
  });

  it('borne les ajustements à ±30 minutes', () => {
    const p = fusionnerParametres({ ajustements: { fajr: 99, isha: -99, dhuhr: 2.6 } });
    expect(p.ajustements.fajr).toBe(30);
    expect(p.ajustements.isha).toBe(-30);
    expect(p.ajustements.dhuhr).toBe(3);
  });

  it('accepte les nouvelles méthodes et refuse les inconnues', () => {
    expect(fusionnerParametres({ methode: 'Maroc' }).methode).toBe('Maroc');
    expect(fusionnerParametres({ methode: 'Lune' }).methode).toBe('MuslimWorldLeague');
  });

  it('vérifie la ville choisie et les favoris', () => {
    expect(estVille(TUNIS)).toBeTrue();
    expect(estVille({ ...TUNIS, latitude: 200 })).toBeFalse();
    const p = fusionnerParametres({ villeMonde: TUNIS, favoris: [TUNIS, { id: 'x' }, 42] });
    expect(p.villeMonde).toEqual(TUNIS);
    expect(p.favoris).toEqual([TUNIS]);
  });

  it('limite le nombre de favoris', () => {
    const beaucoup = Array.from({ length: 20 }, (_, i) => ({ ...TUNIS, id: `v${i}` }));
    expect(fusionnerParametres({ favoris: beaucoup }).favoris.length).toBe(FAVORIS_MAX);
  });

  it('relit les réglages du son de l’adhan', () => {
    const p = fusionnerParametres({ adhanSon: true, adhanVolume: 0.3, adhanPrieres: { fajr: false, isha: 'oui' } });
    expect(p.adhanSon).toBeTrue();
    expect(p.adhanVolume).toBe(0.3);
    expect(p.adhanPrieres.fajr).toBeFalse();
    expect(p.adhanPrieres.isha).toBeTrue();
    expect(fusionnerParametres({ adhanVolume: 7 }).adhanVolume).toBe(0.8);
  });
});
