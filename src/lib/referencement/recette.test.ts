import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { lireFiches } from "@/lib/contenu/lire";
import { ariane } from "./ariane";
import { imageDePartage, imagesDeRecette } from "./images";
import { dureeIso, recetteJsonLd } from "./recette";
import { serialiserJsonLd } from "./serialiser";
import { siteJsonLd } from "./site";

const fiches = lireFiches(join(process.cwd(), "content", "seed"));
const dal = fiches.find((f) => f.slug === "dal-tadka");
const ADRESSE = "https://wikicook.fr/fr/recettes/asie-du-sud/dal-tadka";

const CONTEXTE = {
  adresse: ADRESSE,
  images: [`${ADRESSE}.png`],
  type: "Plat principal",
  portions: "4 portions",
};

describe("dureeIso", () => {
  it("écrit les durées au format ISO 8601", () => {
    expect(dureeIso(0)).toBe("PT0M");
    expect(dureeIso(15)).toBe("PT15M");
    expect(dureeIso(60)).toBe("PT1H");
    expect(dureeIso(95)).toBe("PT1H35M");
  });
});

describe("recetteJsonLd (dal tadka)", () => {
  if (!dal) throw new Error("fiche dal tadka introuvable");
  const ld = recetteJsonLd(dal, CONTEXTE);

  it("contient les champs exigés et recommandés par Google", () => {
    expect(ld["@type"]).toBe("Recipe");
    expect(ld.name).toBe("Dal tadka");
    expect(ld.image).toHaveLength(1);
    expect(ld.prepTime).toBe("PT15M");
    expect(ld.cookTime).toBe("PT40M");
    expect(ld.totalTime).toBe("PT55M");
    expect(ld.recipeYield).toContain("4");
    expect(ld.recipeIngredient).toContain("200 g toor dal (pois d’Angole décortiqués)");
    expect(ld.recipeIngredient).toHaveLength(19);
  });

  it("donne des étapes en texte, doses comprises, groupées par temps", () => {
    expect(ld.recipeInstructions.map((s) => s.name)).toEqual([
      "Les lentilles",
      "Le masala",
      "Le tadka",
    ]);
    const premiere = ld.recipeInstructions[0]?.itemListElement[0];
    expect(premiere?.text).toMatch(/^Rincer 200 g de toor dal à l’eau froide/);
    expect(premiere?.text).not.toContain("{");
    // La note suit l'étape : elle peut porter un geste.
    expect(ld.recipeInstructions[0]?.itemListElement[1]?.text).toMatch(
      /cuillère\. \(en casserole · 8\s?min en autocuiseur\)$/,
    );
    const derniere = ld.recipeInstructions.at(-1)?.itemListElement.at(-1);
    expect(derniere?.url).toBe(`${ADRESSE}#etape-12`);
  });

  it("n'invente aucune note tant qu'il n'y a pas d'avis", () => {
    expect(ld).not.toHaveProperty("aggregateRating");
    expect(ld).not.toHaveProperty("dateModified");
  });

  it("reprend la note et la date de la page quand elles existent", () => {
    const suivi = recetteJsonLd(
      { ...dal, majLe: "2027-01-05T09:00:00+00:00" },
      { ...CONTEXTE, note: { moyenne: 4.333, avis: 3 } },
    );
    expect(suivi.aggregateRating).toMatchObject({ ratingValue: 4.3, ratingCount: 3 });
    expect(suivi.dateModified).toBe("2027-01-05T09:00:00+00:00");
  });

  it("compte le repos dans le temps total, et ne répète pas la cuisine dans les mots-clés", () => {
    const repos = recetteJsonLd(
      {
        ...dal,
        mots_cles: ["Inde", "dal", "plat principal"],
        temps: [...dal.temps, { titre: "Repos", duree_min: 240, etapes: [{ texte: "Attendre." }] }],
      },
      CONTEXTE,
    );
    expect(repos.keywords).toBe("dal");
    expect(repos.totalTime).toBe("PT5H3M");
  });
});

describe("serialiserJsonLd", () => {
  it("empêche un texte de fermer la balise script", () => {
    const sortie = serialiserJsonLd({ name: "</script><script>alert(1)</script> & co\u2028" });
    expect(sortie).not.toMatch(/[<>&\u2028]/);
    expect(JSON.parse(sortie)).toEqual({ name: "</script><script>alert(1)</script> & co\u2028" });
  });
});

describe("images d'une recette", () => {
  const plat = { slug: "dal-tadka", titre: "Dal tadka", langue: "fr" as const };
  const photo = {
    slug: "dal-tadka",
    auteur: "Asha",
    titre: "Dal",
    licence: "CC BY 4.0",
    lien_licence: "https://creativecommons.org/licenses/by/4.0/",
    page: "https://commons.wikimedia.org/wiki/File:Dal.jpg",
    alt: { fr: "Un bol de dal", en: "A bowl of dal" },
    centre: [50, 50] as [number, number],
    zoom: 1,
  };

  it("donne la photo dans les trois formats de Google, avec son auteur et sa licence", () => {
    const images = imagesDeRecette(plat, photo);
    expect(images).toHaveLength(3);
    expect(images[0]).toMatchObject({
      url: "https://wikicook.fr/images/partage/dal-tadka-16x9.jpg",
      creditText: "Asha",
      license: photo.lien_licence,
    });
    expect(imageDePartage(plat, photo).alt).toBe("Un bol de dal");
  });

  it("sans photo, garde la carte avec le nom du plat", () => {
    const carte = "https://wikicook.fr/images/recettes/dal-tadka.png";
    expect(imagesDeRecette(plat)).toEqual([carte]);
    expect(imageDePartage(plat).url).toBe(carte);
  });
});

it("l'accueil donne le nom du site à la racine du domaine", () => {
  expect(siteJsonLd()["@graph"][0]).toMatchObject({
    "@type": "WebSite",
    name: "WikiCook",
    url: "https://wikicook.fr/",
  });
});

it("le fil d'Ariane numérote ses étapes", () => {
  expect(ariane([["Accueil", "https://wikicook.fr/fr"]]).itemListElement).toEqual([
    { "@type": "ListItem", position: 1, name: "Accueil", item: "https://wikicook.fr/fr" },
  ]);
});
