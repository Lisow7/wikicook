import { describe, expect, it } from "vitest";
import { choixMinuteurs, deroule, ecranValide, repere } from "./cuisine";

const temps = [
  {
    titre: "Les lentilles",
    etapes: [
      { texte: "Rincer {toor-dal}.", duree_min: 2 },
      {
        texte: "Cuire avec {eau} et {curcuma}, puis encore {eau}.",
        duree_min: 40,
        note: "en casserole · 8 min en autocuiseur",
      },
    ],
  },
  { titre: "Le tadka", etapes: [{ texte: "Verser aussitôt le tadka sur le dal." }] },
];

describe("deroule", () => {
  it("numérote les étapes en continu et garde le titre du temps", () => {
    const d = deroule(temps);
    expect(d.map((e) => [e.numero, e.temps])).toEqual([
      [1, "Les lentilles"],
      [2, "Les lentilles"],
      [3, "Le tadka"],
    ]);
  });

  it("liste les ingrédients cités, sans doublon", () => {
    const d = deroule(temps);
    expect(d[1]?.ingredients).toEqual(["eau", "curcuma"]);
    expect(d[2]?.ingredients).toEqual([]);
  });
});

describe("ecranValide", () => {
  it("borne l'écran entre « avant de commencer » et la fin", () => {
    expect(ecranValide(-3, 12)).toBe(0);
    expect(ecranValide(5, 12)).toBe(5);
    expect(ecranValide(99, 12)).toBe(13);
    expect(ecranValide(2.7, 12)).toBe(2);
    expect(ecranValide(Number.NaN, 12)).toBe(0);
  });
});

describe("choixMinuteurs", () => {
  it("propose la durée de l'étape et la variante de la note", () => {
    expect(choixMinuteurs(temps[0]!.etapes[1]!)).toEqual([
      { minutes: 40, precision: "en casserole" },
      { minutes: 8, precision: "en autocuiseur" },
    ]);
  });

  it("une seule durée sans note, aucune sans durée", () => {
    expect(choixMinuteurs({ texte: "x", duree_min: 7 })).toEqual([{ minutes: 7, precision: "" }]);
    expect(choixMinuteurs({ texte: "x" })).toEqual([]);
  });

  it("ne répète pas la note quand il n'y a qu'une durée", () => {
    expect(choixMinuteurs({ texte: "x", duree_min: 8, note: "puis égoutter" })).toEqual([
      { minutes: 8, precision: "" },
    ]);
  });

  it("ignore une variante absurde", () => {
    expect(choixMinuteurs({ texte: "x", duree_min: 5, note: "0 min au micro-ondes" })).toEqual([
      { minutes: 5, precision: "" },
    ]);
  });
});

describe("repere", () => {
  it("tire le repère sensoriel de l'étape", () => {
    expect(
      repere("Ajouter 2 tomates, puis couvrir, jusqu’à ce que les tomates fondent en sauce."),
    ).toBe("les tomates fondent en sauce");
    expect(repere("Cuire, jusqu’à ce qu’elles s’écrasent sans effort sous la cuillère.")).toBe(
      "elles s’écrasent sans effort sous la cuillère",
    );
    expect(repere("Chauffer, jusqu’à ce que les graines crépitent, en quelques secondes.")).toBe(
      "les graines crépitent, en quelques secondes",
    );
  });

  it("rien quand l'étape n'a pas de repère", () => {
    expect(repere("Couper le feu.")).toBeNull();
  });
});
