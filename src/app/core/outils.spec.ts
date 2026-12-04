import { cleJour, distanceKm, ecartAngle, formaterDuree, normaliserAngle } from './outils';

describe('outils', () => {
  it('donne le jour civil dans le fuseau du lieu', () => {
    const instant = new Date(Date.UTC(2026, 10, 28, 23, 30)); // 23 h 30 UTC
    expect(cleJour(instant, 'Africa/Nouakchott')).toBe('2026-11-28');
    expect(cleJour(instant, 'Asia/Riyadh')).toBe('2026-11-29');
  });

  it('formate une durée', () => {
    expect(formaterDuree((2 * 3600 + 15 * 60 + 7) * 1000)).toBe('02:15:07');
    expect(formaterDuree(-5)).toBe('00:00:00');
  });

  it('calcule les angles et les distances', () => {
    expect(normaliserAngle(-90)).toBe(270);
    expect(ecartAngle(10, 350)).toBe(20);
    const km = distanceKm({ latitude: 18.0735, longitude: -15.9582 }, { latitude: 21.4225, longitude: 39.8262 });
    expect(km).toBeGreaterThan(5800);
    expect(km).toBeLessThan(6000);
  });
});
