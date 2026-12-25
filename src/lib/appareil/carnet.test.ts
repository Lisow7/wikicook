import { describe, expect, it } from "vitest";
import {
  carnetValide,
  estIdFiche,
  fusionner,
  poser,
  separer,
  valeur,
  vivants,
  type Carnet,
} from "./carnet";

const dal = { titre: "Dal tadka", region: "asie-du-sud", slug: "dal-tadka" };

describe("carnetValide", () => {
  it("garde les éléments bien formés et ignore le reste", () => {
    const brut = {
      "favori:asie-du-sud/dal-tadka": { v: { ...dal, ajouteLe: 1 }, t: 10 },
      "favori:x": { v: { titre: "" }, t: 10 },
      "inconnu:a": { v: true, t: 1 },
      "coche:oignon|piece": { v: true, t: 3 },
      "coche:faux": { v: "oui", t: 3 },
      "placard:sel": { v: false, t: 4 },
      "libre:a1": { v: { nom: "Pain" }, t: 5 },
      "collection:c1": {
        v: { nom: "Semaine", fiches: ["asie-du-sud/dal-tadka", "../x", "asie-du-sud/dal-tadka"] },
        t: 6,
      },
      "cuisine:asie-du-sud/dal-tadka": { v: { ...dal, fois: 2, derniere: 9, personnes: 4 }, t: 7 },
      "favori:supprime": { v: null, t: 8 },
      "sanstemps:a": { v: true },
    };
    const c = carnetValide(brut);
    expect(Object.keys(c).sort()).toEqual(
      [
        "coche:oignon|piece",
        "collection:c1",
        "cuisine:asie-du-sud/dal-tadka",
        "favori:asie-du-sud/dal-tadka",
        "favori:supprime",
        "libre:a1",
        "placard:sel",
      ].sort(),
    );
    expect(valeur(c, "collection", "c1")?.fiches).toEqual(["asie-du-sud/dal-tadka"]);
  });

  it("refuse ce qui n'est pas un objet", () => {
    for (const v of [null, 3, "x", [1]]) expect(carnetValide(v)).toEqual({});
  });

  it("vérifie une recette de courses et ses ingrédients", () => {
    const c = carnetValide({
      "courses:asie-du-sud/dal-tadka": {
        t: 1,
        v: {
          ...dal,
          langue: "fr",
          portions: 4,
          personnes: 6,
          ingredients: [
            {
              entree: "oignon",
              nom: "oignon",
              pluriel: "oignons",
              quantite: 1,
              unite: "piece",
              regle: "entier_ou_moitie",
              rayon: "fruits-et-legumes",
            },
            { entree: "x", nom: "x", quantite: -1, unite: "g", regle: "cuisine", rayon: "autre" },
            "pas un objet",
          ],
        },
      },
      "courses:mauvaise": {
        t: 1,
        v: { ...dal, langue: "de", portions: 4, personnes: 4, ingredients: [] },
      },
    });
    const r = valeur(c, "courses", "asie-du-sud/dal-tadka");
    expect(r?.ingredients).toHaveLength(1);
    expect(r?.ingredients[0]?.placard).toBe(false);
    expect(valeur(c, "courses", "mauvaise")).toBeNull();
  });
});

describe("poser et fusionner", () => {
  it("une suppression laisse une trace datée, sauf si l'élément n'existait pas", () => {
    let c: Carnet = {};
    expect(poser(c, "favori", "a/b", null, 5)).toBe(c);
    c = poser(c, "favori", "a/b", { ...dal, ajouteLe: 1 }, 10);
    c = poser(c, "favori", "a/b", null, 3); // horloge qui recule
    expect(c["favori:a/b"]).toEqual({ v: null, t: 11 });
    expect(vivants(c, "favori")).toEqual([]);
  });

  it("le plus récent l'emporte, élément par élément", () => {
    const a: Carnet = {
      "favori:x/a": { v: { ...dal, ajouteLe: 1 }, t: 5 },
      "favori:x/b": { v: { ...dal, ajouteLe: 1 }, t: 20 },
    };
    const b: Carnet = {
      "favori:x/a": { v: null, t: 9 },
      "favori:x/b": { v: null, t: 10 },
      "libre:z": { v: { nom: "Pain" }, t: 1 },
    };
    const f = fusionner(a, b);
    expect(f["favori:x/a"]?.v).toBeNull();
    expect(f["favori:x/b"]?.v).not.toBeNull();
    expect(f["libre:z"]).toBeDefined();
    expect(fusionner(b, a)).toEqual(f);
  });
});

describe("identifiants", () => {
  it("reconnaît une fiche et une clé complète", () => {
    expect(estIdFiche("asie-du-sud/dal-tadka")).toBe(true);
    expect(estIdFiche("../etc")).toBe(false);
    expect(separer("favori:a/b")).toEqual(["favori", "a/b"]);
    expect(separer(":a")).toBeNull();
    expect(separer("nimporte:a")).toBeNull();
  });
});

describe("table et recette en cours (synchronisées avec le compte)", () => {
  it("valide la table et la recette en cours, refuse le reste", () => {
    const maintenant = Date.now();
    const brut = {
      "table:moi": { v: { personnes: 6 }, t: 1 },
      "table:abimee": { v: { personnes: 99 }, t: 1 },
      "encours:moi": {
        v: {
          fiche: "asie-du-sud/dal-tadka",
          titre: "Dal tadka",
          adresse: "/fr/cuisiner/asie-du-sud/dal-tadka",
          ecran: 2,
          total: 8,
          personnes: 4,
          majLe: maintenant,
        },
        t: 2,
      },
      "encours:ailleurs": {
        v: {
          fiche: "x",
          titre: "x",
          adresse: "https://exemple.com",
          ecran: 0,
          total: 1,
          personnes: 1,
          majLe: maintenant,
        },
        t: 2,
      },
    };
    const c = carnetValide(brut);
    expect(c["table:moi"]?.v).toEqual({ personnes: 6 });
    expect(c["table:abimee"]).toBeUndefined();
    expect(c["encours:moi"]?.v).toMatchObject({ ecran: 2 });
    expect(c["encours:ailleurs"]).toBeUndefined();
  });

  it("la semaine : sept soirs, sans rien d'inconnu", () => {
    const soirs = [
      { fiche: "afrique/mafe", autre: 1 },
      null,
      { fiche: "afrique/mafe", reste: true },
      { fiche: "https://exemple.com" },
      "x",
      {},
      null,
    ];
    const lue = carnetValide({
      "semaine:moi": { v: { soirs, courses: ["afrique/mafe", 3] }, t: 1 },
      "semaine:courte": { v: { soirs: [null] }, t: 1 },
    });
    expect(lue["semaine:moi"]?.v).toEqual({
      soirs: [
        { fiche: "afrique/mafe" },
        null,
        { fiche: "afrique/mafe", reste: true },
        null,
        null,
        null,
        null,
      ],
      courses: ["afrique/mafe"],
    });
    expect(lue["semaine:courte"]).toBeUndefined();
  });
});
