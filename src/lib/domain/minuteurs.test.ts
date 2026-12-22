import { describe, expect, it } from "vitest";
import {
  ajouter,
  arreterSonnerie,
  creerMinuteur,
  DUREE_MAX,
  ecrireDuree,
  etat,
  mettreEnPause,
  MINUTE,
  MINUTEURS_MAX,
  minuteursValides,
  prochaineFin,
  reprendre,
  restant,
  SONNERIE_MAX,
} from "./minuteurs";

const T0 = 1_000_000;
const lentilles = () => creerMinuteur("a", 2, "Lentilles", 40 * MINUTE, T0);

describe("creerMinuteur", () => {
  it("retient l'heure de fin, pas un compte à rebours", () => {
    expect(lentilles()).toMatchObject({ fin: T0 + 40 * MINUTE, etape: 2, arrete: false });
  });

  it("refuse une durée nulle, négative, infinie ou de plus de 12 h", () => {
    for (const d of [0, -1, Number.NaN, Infinity, DUREE_MAX + 1]) {
      expect(() => creerMinuteur("a", 1, "x", d, T0)).toThrow(RangeError);
    }
  });
});

describe("restant et etat", () => {
  it("reste juste après une longue veille (calcul depuis l'heure de fin)", () => {
    const m = lentilles();
    expect(restant(m, T0 + 39 * MINUTE)).toBe(MINUTE);
    expect(etat(m, T0 + 39 * MINUTE)).toBe("en_cours");
  });

  it("sonne à la fin, puis s'arrête seul après 2 min", () => {
    const m = lentilles();
    const fin = T0 + 40 * MINUTE;
    expect(restant(m, fin + 5000)).toBe(0);
    expect(etat(m, fin)).toBe("sonne");
    expect(etat(m, fin + SONNERIE_MAX - 1)).toBe("sonne");
    expect(etat(m, fin + SONNERIE_MAX)).toBe("fini");
  });

  it("ne sonne plus une fois arrêté", () => {
    expect(etat(arreterSonnerie(lentilles()), T0 + 41 * MINUTE)).toBe("fini");
  });
});

describe("pause, reprise, + 1 min", () => {
  it("met en pause et reprend sans perdre de temps", () => {
    const enPause = mettreEnPause(lentilles(), T0 + 10 * MINUTE);
    expect(etat(enPause, T0 + 20 * MINUTE)).toBe("pause");
    expect(restant(enPause, T0 + 20 * MINUTE)).toBe(30 * MINUTE);
    const repris = reprendre(enPause, T0 + 20 * MINUTE);
    expect(repris.fin).toBe(T0 + 50 * MINUTE);
    expect(reprendre(repris, T0)).toBe(repris);
  });

  it("ne met pas en pause un minuteur déjà fini ou déjà en pause", () => {
    const fini = lentilles();
    expect(mettreEnPause(fini, T0 + 41 * MINUTE)).toBe(fini);
    const enPause = mettreEnPause(fini, T0);
    expect(mettreEnPause(enPause, T0 + MINUTE)).toBe(enPause);
  });

  it("+ 1 min repart depuis maintenant quand ça sonne, et rallume la sonnerie", () => {
    const sonne = arreterSonnerie(lentilles());
    const plus = ajouter(sonne, MINUTE, T0 + 41 * MINUTE);
    expect(plus.fin).toBe(T0 + 42 * MINUTE);
    expect(plus.arrete).toBe(false);
  });

  it("+ 1 min prolonge un minuteur en cours ou en pause", () => {
    expect(ajouter(lentilles(), MINUTE, T0).fin).toBe(T0 + 41 * MINUTE);
    const enPause = mettreEnPause(lentilles(), T0);
    expect(ajouter(enPause, MINUTE, T0).resteEnPause).toBe(41 * MINUTE);
  });

  it("ne dépasse jamais 12 h", () => {
    const long = creerMinuteur("b", 1, "x", DUREE_MAX, T0);
    expect(ajouter(long, MINUTE, T0).fin).toBe(T0 + DUREE_MAX);
    expect(ajouter(mettreEnPause(long, T0), MINUTE, T0).resteEnPause).toBe(DUREE_MAX);
  });
});

describe("prochaineFin", () => {
  it("donne la fin la plus proche parmi les minuteurs en marche", () => {
    const a = lentilles();
    const b = creerMinuteur("b", 6, "Tomates", 7 * MINUTE, T0);
    const c = mettreEnPause(creerMinuteur("c", 1, "x", MINUTE, T0), T0);
    expect(prochaineFin([a, b, c], T0)).toBe(T0 + 7 * MINUTE);
    expect(prochaineFin([a, b], T0 + 8 * MINUTE)).toBe(T0 + 40 * MINUTE);
    expect(prochaineFin([], T0)).toBeNull();
  });
});

describe("ecrireDuree", () => {
  it("écrit minutes et secondes, puis les heures", () => {
    expect(ecrireDuree(252_000)).toBe("04:12");
    expect(ecrireDuree(0)).toBe("00:00");
    expect(ecrireDuree(-5)).toBe("00:00");
    expect(ecrireDuree(400)).toBe("00:01");
    expect(ecrireDuree(65 * MINUTE)).toBe("1:05:00");
  });
});

describe("minuteursValides", () => {
  it("garde les minuteurs bien formés et écarte le reste", () => {
    const bon = lentilles();
    const enPause = mettreEnPause(lentilles(), T0);
    expect(minuteursValides([bon, enPause])).toEqual([bon, enPause]);
    expect(minuteursValides("x")).toEqual([]);
    expect(
      minuteursValides([
        null,
        { ...bon, id: 3 },
        { ...bon, etape: -1 },
        { ...bon, etape: 1.5 },
        { ...bon, libelle: "x".repeat(81) },
        { ...bon, duree: DUREE_MAX + 1 },
        { ...bon, fin: "demain" },
        { ...bon, resteEnPause: -1 },
        { ...bon, arrete: "non" },
      ]),
    ).toEqual([]);
  });

  it("n'en garde pas plus que le maximum", () => {
    const beaucoup = Array.from({ length: 10 }, (_, i) => ({ ...lentilles(), id: `m${i}` }));
    expect(minuteursValides(beaucoup)).toHaveLength(MINUTEURS_MAX);
  });
});
