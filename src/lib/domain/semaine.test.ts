import { describe, expect, it } from "vitest";
import {
  aCuisiner,
  ATTENTE_COURTE,
  changerSoir,
  enDouble,
  ideesPour,
  jourDeLaSemaine,
  restesPour,
  SEMAINE_LIBRE,
  SOIR_COURT,
  tirerSemaine,
  type PlatDuSoir,
  type Soirs,
} from "./semaine";

const REGIONS = ["europe", "afrique", "asie-du-sud", "ameriques"];
/** 24 plats : 4 régions, la moitié trop longs pour un soir de semaine, un tiers qui se garde. */
const plats: PlatDuSoir[] = Array.from({ length: 24 }, (_, i) => ({
  id: `${REGIONS[i % 4]}/plat-${i}`,
  region: REGIONS[i % 4]!,
  minutes: i % 2 ? 40 : 120,
  attente: i === 5 ? 600 : 0,
  chair: i % 3 !== 0,
  garde: i % 3 === 1 ? 3 : 0,
}));
const plat = (id?: string) => plats.find((p) => p.id === id)!;

/** Un hasard qui se répète : un essai raté se rejoue à l'identique. */
function hasardDe(graine: number) {
  let x = graine;
  return () => (x = (x * 16807) % 2147483647) / 2147483647;
}

describe("tirerSemaine", () => {
  it("suit ses quatre règles, quel que soit le hasard", () => {
    for (let graine = 1; graine <= 200; graine++) {
      const soirs = tirerSemaine(plats, hasardDe(graine));
      expect(soirs.every(Boolean)).toBe(true);
      const cuisines = soirs.filter((s) => !s?.reste).map((s) => plat(s?.fiche));
      expect(new Set(cuisines).size, "jamais deux fois le même plat").toBe(cuisines.length);
      expect(cuisines.filter((p) => p.chair).length).toBeLessThanOrEqual(3);
      soirs.forEach((s, j) => {
        const p = plat(s?.fiche);
        if (s?.reste) {
          expect(soirs[j - 2]?.fiche, "les restes d'avant-hier").toBe(s.fiche);
          return expect(p.garde).toBeGreaterThanOrEqual(2);
        }
        if (j < 5) {
          expect(p.minutes).toBeLessThanOrEqual(SOIR_COURT);
          expect(p.attente).toBeLessThanOrEqual(ATTENTE_COURTE);
        }
        if (j && !soirs[j - 1]?.reste)
          expect(p.region, "une autre région que la veille").not.toBe(
            plat(soirs[j - 1]?.fiche).region,
          );
      });
      expect(soirs.filter((s) => s?.reste)).toHaveLength(1);
    }
  });

  it("laisse des soirs libres plutôt que de répéter, quand la table a peu de choix", () => {
    const soirs = tirerSemaine([{ ...plats[1]!, garde: 0 }, plats[2]!], hasardDe(1));
    expect(soirs.filter(Boolean).map((s) => s!.fiche)).toEqual([plats[1]!.id, plats[2]!.id]);
    expect(tirerSemaine([])).toEqual(SEMAINE_LIBRE);
  });
});

describe("changer un soir", () => {
  const garde = plats[1]!;
  const autre = plats[3]!;
  const soirs: Soirs = changerSoir(
    plats,
    changerSoir(plats, SEMAINE_LIBRE, 0, { fiche: garde.id }),
    2,
    { fiche: garde.id, reste: true },
  );

  it("un plat dont on finit les restes se cuisine en double", () => {
    expect(enDouble(soirs, soirs[0]!)).toBe(true);
    expect(enDouble(soirs, soirs[2]!)).toBe(false);
    const avec = changerSoir(plats, soirs, 5, { fiche: autre.id });
    expect(aCuisiner(avec, 3)).toEqual([
      { fiche: garde.id, personnes: 6 },
      { fiche: autre.id, personnes: 3 },
    ]);
  });

  it("un plat enlevé emporte ses restes", () => {
    expect(changerSoir(plats, soirs, 0, { fiche: autre.id })[2]).toBeNull();
    expect(changerSoir(plats, soirs, 0, null)).toEqual(SEMAINE_LIBRE);
  });

  it("propose les restes tant qu'ils sont bons, et une seule fois", () => {
    const cuisine = changerSoir(plats, SEMAINE_LIBRE, 0, { fiche: garde.id });
    expect(restesPour(plats, cuisine, 3)).toEqual([{ fiche: garde.id, jour: 0 }]);
    expect(restesPour(plats, cuisine, 4)).toEqual([]);
    expect(restesPour(plats, soirs, 1)).toEqual([]);
    expect(restesPour(plats, soirs, 2)).toEqual([{ fiche: garde.id, jour: 0 }]);
  });
});

describe("ideesPour", () => {
  it("trois plats de ce soir-là, pas encore vus, puis d'autres", () => {
    const vus: string[] = [];
    for (let i = 0; i < 3; i++) {
      const idees = ideesPour(plats, SEMAINE_LIBRE, 1, vus, hasardDe(7)).map((p) => p.id);
      expect(new Set(idees).size).toBe(3);
      expect(idees.filter((id) => vus.includes(id))).toEqual([]);
      expect(idees.every((id) => plat(id).minutes <= SOIR_COURT)).toBe(true);
      vus.push(...idees);
    }
  });

  it("moins de trois s'il n'y en a pas plus", () => {
    expect(ideesPour(plats.slice(0, 2), SEMAINE_LIBRE, 0)).toEqual([plats[1]]);
  });
});

it("la semaine commence le lundi", () => {
  expect(jourDeLaSemaine(new Date(2026, 11, 21))).toBe(0);
  expect(jourDeLaSemaine(new Date(2026, 11, 27))).toBe(6);
});
