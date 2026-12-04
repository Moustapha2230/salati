import {
  decalerJour,
  ecartMinutes,
  formaterHeuresMinutes,
  hegireDe,
  horairesPour,
  imsakDe,
  infosRamadan,
  jourDepuisCle,
  nombreDeJours,
  parametresCalcul
} from './calcul';
import { CleHoraire, Lieu } from './models';

const NUL: Record<CleHoraire, number> = { fajr: 0, chourouq: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0 };
const NOUAKCHOTT: Lieu = {
  nomFr: 'Nouakchott',
  nomAr: 'نواكشوط',
  latitude: 18.0735,
  longitude: -15.9582,
  fuseau: 'Africa/Nouakchott'
};

describe('calcul', () => {
  it('lit et décale les jours civils (fins de mois et d’année)', () => {
    expect(jourDepuisCle('2026-03-07')).toEqual({ annee: 2026, mois: 3, jour: 7 });
    expect(decalerJour({ annee: 2026, mois: 12, jour: 31 }, 1)).toEqual({ annee: 2027, mois: 1, jour: 1 });
    expect(decalerJour({ annee: 2026, mois: 3, jour: 1 }, -1)).toEqual({ annee: 2026, mois: 2, jour: 28 });
  });

  it('compte les jours du mois (année bissextile comprise)', () => {
    expect(nombreDeJours(2028, 2)).toBe(29);
    expect(nombreDeJours(2026, 2)).toBe(28);
    expect(nombreDeJours(2026, 11)).toBe(30);
  });

  it('calcule 6 horaires dans l’ordre de la journée', () => {
    const h = horairesPour(
      NOUAKCHOTT,
      { annee: 2026, mois: 11, jour: 28 },
      parametresCalcul({
        methode: 'MuslimWorldLeague',
        ecole: 'malikite',
        ajustements: NUL
      })
    );
    expect(h.map((x) => x.cle)).toEqual(['fajr', 'chourouq', 'dhuhr', 'asr', 'maghrib', 'isha']);
    for (let i = 1; i < h.length; i++) expect(h[i].date.getTime()).toBeGreaterThan(h[i - 1].date.getTime());
    expect(h[0].heure).toMatch(/^\d\d:\d\d$/);
  });

  it('applique les ajustements manuels', () => {
    const jour = { annee: 2026, mois: 11, jour: 28 };
    const base = horairesPour(
      NOUAKCHOTT,
      jour,
      parametresCalcul({ methode: 'MuslimWorldLeague', ecole: 'malikite', ajustements: NUL })
    );
    const plus5 = horairesPour(
      NOUAKCHOTT,
      jour,
      parametresCalcul({ methode: 'MuslimWorldLeague', ecole: 'malikite', ajustements: { ...NUL, maghrib: 5 } })
    );
    expect(ecartMinutes(base[4].date, plus5[4].date)).toBe(5);
  });

  it('Asr hanafite est plus tard qu’Asr malékite', () => {
    const jour = { annee: 2026, mois: 11, jour: 28 };
    const m = horairesPour(
      NOUAKCHOTT,
      jour,
      parametresCalcul({ methode: 'MuslimWorldLeague', ecole: 'malikite', ajustements: NUL })
    );
    const h = horairesPour(
      NOUAKCHOTT,
      jour,
      parametresCalcul({ methode: 'MuslimWorldLeague', ecole: 'hanafite', ajustements: NUL })
    );
    expect(h[3].date.getTime()).toBeGreaterThan(m[3].date.getTime());
  });

  it('construit les méthodes absentes de la librairie (UOIF : Fajr plus tardif)', () => {
    const jour = { annee: 2026, mois: 11, jour: 28 };
    const mwl = horairesPour(
      NOUAKCHOTT,
      jour,
      parametresCalcul({ methode: 'MuslimWorldLeague', ecole: 'malikite', ajustements: NUL })
    );
    const uoif = horairesPour(
      NOUAKCHOTT,
      jour,
      parametresCalcul({ methode: 'France', ecole: 'malikite', ajustements: NUL })
    );
    expect(uoif[0].date.getTime()).toBeGreaterThan(mwl[0].date.getTime());
  });

  it('place l’Imsak 10 minutes avant Fajr', () => {
    const h = horairesPour(
      NOUAKCHOTT,
      { annee: 2026, mois: 11, jour: 28 },
      parametresCalcul({
        methode: 'MuslimWorldLeague',
        ecole: 'malikite',
        ajustements: NUL
      })
    );
    const imsak = imsakDe(h);
    expect(imsak).not.toBeNull();
    expect(ecartMinutes(imsak as Date, h[0].date)).toBe(10);
  });

  it('convertit en date hégirienne (Umm al-Qura)', () => {
    // 1er Ramadan 1447 = 18 février 2026 (Umm al-Qura)
    expect(hegireDe({ annee: 2026, mois: 2, jour: 18 })).toEqual({ annee: 1447, mois: 9, jour: 1 });
  });

  it('trouve le prochain Ramadan, ou le jour du Ramadan en cours', () => {
    const avant = infosRamadan({ annee: 2026, mois: 11, jour: 28 });
    expect(avant.enCours).toBeFalse();
    expect(avant.joursAvant).toBeGreaterThan(0);
    expect(hegireDe(avant.debut)).toEqual(jasmine.objectContaining({ mois: 9, jour: 1 }));

    const pendant = infosRamadan({ annee: 2026, mois: 2, jour: 20 });
    expect(pendant.enCours).toBeTrue();
    expect(pendant.jourRamadan).toBe(3);
    expect(pendant.debut).toEqual({ annee: 2026, mois: 2, jour: 18 });
    expect(hegireDe(decalerJour(pendant.fin, 1)).mois).toBe(10);
  });

  it('formate une durée en heures et minutes', () => {
    expect(formaterHeuresMinutes((13 * 60 + 5) * 60_000)).toBe('13 h 05');
    expect(formaterHeuresMinutes(-1000)).toBe('0 h 00');
  });
});
