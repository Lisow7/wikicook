/**
 * Données structurées schema.org/Recipe d'une fiche (CA1.7).
 * Exigences Google (recette) : `name` et `image` obligatoires ; le reste est recommandé.
 * Pas de `aggregateRating` tant qu'il n'y a aucun avis : une note vide est refusée par Google.
 */
import { doseAffichee, etapeEnTexte, segmenterEtape } from "@/lib/domain/doses";
import { dureesDe, dureeTotale } from "@/lib/domain/choix";
import type { Fiche } from "@/lib/contenu/schema";

const TYPES: Record<Fiche["type"], string> = {
  entree: "Entrée",
  plat: "Plat principal",
  dessert: "Dessert",
  accompagnement: "Accompagnement",
  boisson: "Boisson",
  base: "Base",
};

/** Durée ISO 8601 (« PT1H5M »), format attendu par schema.org. */
export function dureeIso(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (minutes === 0) return "PT0M";
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}`;
}

export function recetteJsonLd(fiche: Fiche, adresse: string, images: string[], site: string) {
  const ingredients = fiche.ingredients.flatMap((g) =>
    g.liste.map((i) => {
      const d = doseAffichee(i, 1, fiche.langue);
      return [d.quantite, d.nom, i.detail && `(${i.detail})`].filter(Boolean).join(" ");
    }),
  );

  const parId = new Map(fiche.ingredients.flatMap((g) => g.liste.map((i) => [i.id, i] as const)));
  let numero = 0;
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: fiche.titre,
    ...(fiche.nom_origine && { alternateName: fiche.nom_origine.texte }),
    description: fiche.accroche,
    image: images,
    url: adresse,
    inLanguage: fiche.langue,
    author: { "@type": "Organization", name: site, url: new URL(adresse).origin },
    prepTime: dureeIso(fiche.preparation_min),
    cookTime: dureeIso(fiche.cuisson_min),
    // Le temps total compte aussi l'attente (marinade, trempage), comme sur la page.
    totalTime: dureeIso(dureeTotale(dureesDe(fiche))),
    recipeYield: [String(fiche.portions), `${fiche.portions} portions`],
    recipeCategory: TYPES[fiche.type],
    recipeCuisine: fiche.origine[0],
    keywords: fiche.mots_cles.join(", "),
    recipeIngredient: ingredients,
    recipeInstructions: fiche.temps.map((t) => ({
      "@type": "HowToSection",
      name: t.titre,
      itemListElement: t.etapes.map((e) => {
        numero += 1;
        return {
          "@type": "HowToStep",
          // La note peut porter un geste (« puis égoutter ») : elle suit l'étape.
          text: [
            etapeEnTexte(segmenterEtape(e.texte, parId, 1, fiche.langue)),
            e.note && `(${e.note})`,
          ]
            .filter(Boolean)
            .join(" "),
          url: `${adresse}#etape-${numero}`,
        };
      }),
    })),
  };
}

/**
 * Sérialise pour une balise <script type="application/ld+json"> : `<`, `>` et `&` sont échappés,
 * ainsi qu'U+2028 et U+2029, pour qu'aucun texte ne puisse fermer la balise (XSS).
 */
export function serialiserJsonLd(donnees: unknown): string {
  return JSON.stringify(donnees)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
