import { describe, expect, it } from "vitest";
import {
  poser,
  type Carnet,
  type IngredientCourses,
  type RecetteCourses,
} from "@/lib/appareil/carnet";
import { ecrireTotal, listeDeCourses, listeEnTexte } from "./courses";

const ing = (
  o: Partial<IngredientCourses> & Pick<IngredientCourses, "entree" | "nom">,
): IngredientCourses => ({
  quantite: 1,
  unite: "piece",
  regle: "cuisine",
  rayon: "fruits-et-legumes",
  placard: false,
  facultatif: false,
  ...o,
});

const recette = (
  slug: string,
  titre: string,
  personnes: number,
  ingredients: IngredientCourses[],
): RecetteCourses => ({
  titre,
  region: "asie-du-sud",
  slug,
  langue: "fr",
  portions: 4,
  personnes,
  ingredients,
});

function carnet(): Carnet {
  let c: Carnet = {};
  c = poser(
    c,
    "courses",
    "asie-du-sud/dal-tadka",
    recette("dal-tadka", "Dal tadka", 6, [
      ing({ entree: "oignon", nom: "oignon", pluriel: "oignons", regle: "entier_ou_moitie" }),
      ing({ entree: "toor-dal", nom: "toor dal", quantite: 200, unite: "g", rayon: "ingredients" }),
      ing({
        entree: "sel",
        nom: "sel",
        quantite: 1,
        unite: "c_cafe",
        regle: "a_gouter",
        rayon: "ingredients",
        placard: true,
      }),
      ing({
        entree: "fenugrec",
        nom: "fenugrec",
        quantite: 1,
        unite: "c_cafe",
        rayon: "herbes-et-epices",
        facultatif: true,
      }),
      ing({ entree: "eau", nom: "eau", quantite: 75, unite: "cl", rayon: "ingredients" }),
      ing({ entree: "bizarre", nom: "bizarre", quantite: 1, unite: "inconnue", regle: "inconnue" }),
    ]),
    1,
  );
  c = poser(
    c,
    "courses",
    "asie-du-sud/chana",
    recette("chana", "Chana masala", 4, [
      ing({ entree: "oignon", nom: "oignon", pluriel: "oignons", quantite: 2 }),
      ing({
        entree: "toor-dal",
        nom: "toor dal",
        quantite: 0.8,
        unite: "kg",
        rayon: "ingredients",
      }),
      ing({ entree: "eau", nom: "eau", quantite: 0.5, unite: "l", rayon: "ingredients" }),
    ]),
    2,
  );
  return c;
}

describe("listeDeCourses", () => {
  it("additionne un ingrédient présent dans 2 recettes, par rayon", () => {
    const l = listeDeCourses(carnet(), "fr");
    const legumes = l.rayons.find((r) => r.rayon === "fruits-et-legumes")?.articles ?? [];
    const oignons = legumes.find((a) => a.entree === "oignon");
    expect(oignons?.quantite).toBe("3\u00a0et\u00a0½");
    expect(oignons?.nom).toBe("oignons");
    expect(oignons?.recettes).toEqual(["Chana masala", "Dal tadka"]);
    const epicerie = l.rayons.find((r) => r.rayon === "ingredients")?.articles ?? [];
    expect(epicerie.find((a) => a.entree === "toor-dal")?.quantite).toBe("1,1 kg");
    expect(epicerie.find((a) => a.entree === "eau")?.quantite).toBe("1,625 l");
    expect(l.rayons.find((r) => r.rayon === "herbes-et-epices")?.articles[0]?.facultatif).toBe(
      true,
    );
  });

  it("range le placard de base à part, et le choix de la personne l'emporte", () => {
    let c = carnet();
    let l = listeDeCourses(c, "fr");
    expect(l.placard.map((a) => a.entree)).toEqual(["sel"]);
    expect(l.placard[0]?.aGouter).toBe(true);
    c = poser(c, "placard", "sel", false, 3);
    c = poser(c, "placard", "oignon", true, 4);
    l = listeDeCourses(c, "fr");
    expect(l.placard.map((a) => a.entree)).toEqual(["oignon"]);
  });

  it("compte ce qui reste à acheter et met les articles cochés en bas", () => {
    let c = carnet();
    const avant = listeDeCourses(c, "fr").restants;
    c = poser(c, "coche", "toor-dal|g", true, 5);
    c = poser(c, "libre", "a1", { nom: "Pain" }, 6);
    c = poser(c, "libre", "a2", { nom: "Beurre" }, 6);
    c = poser(c, "coche", "libre:a2", true, 7);
    const l = listeDeCourses(c, "fr");
    expect(l.restants).toBe(avant - 1 + 1);
    const epicerie = l.rayons.find((r) => r.rayon === "ingredients")?.articles ?? [];
    expect(epicerie.at(-1)?.entree).toBe("toor-dal");
    const autres = l.rayons.find((r) => r.rayon === "autre")?.articles ?? [];
    expect(autres.map((a) => a.nom)).toEqual(["Pain", "Beurre"]);
  });

  it("donne une liste vide sans recette", () => {
    expect(listeDeCourses({}, "en")).toEqual({ rayons: [], placard: [], restants: 0 });
  });
});

describe("ecrireTotal et listeEnTexte", () => {
  it("écrit les unités dans la langue de la liste", () => {
    expect(ecrireTotal(2, "c_soupe", "fr")).toBe("2 c. à soupe");
    expect(ecrireTotal(1, "pincee", "en")).toBe("1 pinch");
    expect(ecrireTotal(2, "pincee", "en")).toBe("2 pinches");
    expect(ecrireTotal(250, "ml", "fr")).toBe("250 ml");
    expect(ecrireTotal(1500, "g", "fr")).toBe("1,5\u00a0kg");
    expect(ecrireTotal(1500, "ml", "en")).toBe("1.5\u00a0l");
    expect(ecrireTotal(3, "inconnue" as Parameters<typeof ecrireTotal>[1], "fr")).toBe("3");
  });

  it("partage seulement ce qui reste à acheter", () => {
    let c = carnet();
    c = poser(c, "coche", "eau|ml", true, 9);
    const texte = listeEnTexte(
      listeDeCourses(c, "fr"),
      {
        "fruits-et-legumes": "Légumes",
        "herbes-et-epices": "Épices",
        ingredients: "Épicerie",
        autre: "Autres",
      },
      "à goûter",
    );
    expect(texte).toContain("Légumes\n- oignons : 3\u00a0et\u00a0½");
    expect(texte).not.toContain("eau");
    expect(texte).not.toContain("Autres");
    c = poser({}, "libre", "a", { nom: "Sel fin" }, 1);
    const l = listeDeCourses(c, "fr");
    l.rayons[0]!.articles.push({
      cle: "x",
      nom: "piment",
      quantite: "",
      aGouter: true,
      recettes: [],
      facultatif: false,
      coche: false,
    });
    expect(
      listeEnTexte(
        l,
        { "fruits-et-legumes": "", "herbes-et-epices": "", ingredients: "", autre: "Autres" },
        "à goûter",
      ),
    ).toBe("Autres\n- Sel fin\n- piment (à goûter)");
  });
});
