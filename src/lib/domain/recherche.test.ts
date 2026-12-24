import { describe, expect, it } from "vitest";
import { aEviter, ditSans, garderProches, lettresDEcart, tousLesMots } from "./recherche.ts";

const r = (nom_trouve: string, score: number) => ({ nom_trouve, score });
const noms = (liste: { nom_trouve: string }[]) => liste.map((x) => x.nom_trouve);

describe("garderProches", () => {
  it("écarte ce qui ne ressemble que de loin", () => {
    expect(garderProches([r("garlic", 0.4), r("avocado", 0.4)], "gado gado")).toEqual([]);
    expect(garderProches([r("burghul", 0.57)], "burger")).toEqual([]);
    expect(garderProches([r("tahiné", 0.43)], "tajine")).toEqual([]);
  });

  it("garde les fautes de frappe, même quand la base les juge lointaines", () => {
    expect(noms(garderProches([r("Cumin", 0.5), r("Cumbava", 0.5)], "cumun"))).toEqual(["Cumin"]);
    expect(noms(garderProches([r("spaghetti", 0.58)], "spagetti"))).toEqual(["spaghetti"]);
    expect(noms(garderProches([r("Houmous", 0.71)], "houmos"))).toEqual(["Houmous"]);
  });

  it("ne montre plus les « presque » quand un mot est reconnu", () => {
    const trouves = [r("Oyakodon", 1), r("Noix muscade", 2), r("Olive noire", 0.6)];
    expect(noms(garderProches(trouves, "noix"))).toEqual(["Oyakodon", "Noix muscade"]);
  });

  it("accepte un résultat sans nom trouvé", () => {
    expect(garderProches([{ nom_trouve: null, score: 0.5 }], "riz")).toEqual([]);
  });
});

describe("lettresDEcart", () => {
  it("compte les lettres à changer", () => {
    expect(lettresDEcart("cumun", "cumin")).toBe(1);
    expect(lettresDEcart("", "riz")).toBe(3);
    expect(lettresDEcart("riz", "riz")).toBe(0);
  });
});

describe("aEviter", () => {
  it.each([
    ["sans gluten", "gluten"],
    ["Recette", null],
    ["sans œufs", "oeufs"],
    ["allergie aux noix", "fruits-a-coque"],
    ["allergique aux cacahuètes", "arachides"],
    ["intolérance au lactose", "lait"],
    ["coeliaque", "gluten"],
    ["gluten-free", "gluten"],
    ["dairy free", "lait"],
    ["peanut allergy", "arachides"],
    ["sans viande", "vegetarien"],
    ["lait de coco", null],
    ["noix", null],
    ["sans piment", null],
  ])("« %s »", (saisie, attendu) => {
    expect(aEviter(saisie)).toBe(attendu);
  });
});

describe("ditSans", () => {
  it("ne croit que le texte qui le dit", () => {
    expect(ditSans("Tamari sans gluten", "gluten")).toBe(true);
    expect(ditSans("Sans arachide, plus amer ; contient du sésame.", "sesame")).toBe(false);
    expect(ditSans("Sans arachide, plus amer ; contient du sésame.", "arachides")).toBe(true);
    expect(ditSans("Farine de riz", "gluten")).toBe(false);
    expect(ditSans("sans rien", "vegan")).toBe(false);
  });
});

describe("tousLesMots", () => {
  it("veut le début de chaque mot tapé", () => {
    const riz = ["Egg fried rice", "leftovers", "China"];
    expect(tousLesMots("Fried ri", riz)).toBe(true);
    expect(tousLesMots("china egg", riz)).toBe(true);
    expect(tousLesMots("fried chicken", riz)).toBe(false);
    expect(tousLesMots(" ", riz)).toBe(false);
  });
});
