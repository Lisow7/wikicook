/**
 * Données structurées schema.org/Recipe d'une fiche (CA1.7).
 * Exigences Google (recette) : `name` et `image` obligatoires ; le reste est recommandé.
 * `aggregateRating` seulement quand la page montre la note (3 avis au moins) : jamais de note vide.
 */
import { doseAffichee, etapeEnTexte, segmenterEtape } from "@/lib/domain/doses";
import type { Fiche } from "@/lib/contenu/schema";
import { ATTENTE_MAX, dureesDe } from "@/lib/domain/choix";
import type { imagesDeRecette } from "./images";
import { EDITEUR } from "./site";

/** Durée ISO 8601 (« PT1H5M »), format attendu par schema.org. */
export function dureeIso(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (minutes === 0) return "PT0M";
  return `PT${h ? `${h}H` : ""}${m ? `${m}M` : ""}`;
}

type Contexte = {
  adresse: string;
  images: ReturnType<typeof imagesDeRecette>;
  /** « Plat principal », « Main course » : dans la langue de la fiche. */
  type: string;
  /** « 4 portions » */
  portions: string;
  /** La moyenne montrée sur la page, s'il y en a une. */
  note?: { moyenne: number; avis: number };
};

export function recetteJsonLd(fiche: Fiche, { adresse, images, type, portions, note }: Contexte) {
  const { minutes, attente } = dureesDe(fiche);
  // Google : un mot-clé ne répète ni le type du plat ni sa cuisine.
  const dejaDits = new Set([type, fiche.origine[0]].map((x) => x?.toLowerCase()));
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
    author: EDITEUR,
    ...(fiche.majLe && { dateModified: fiche.majLe }),
    prepTime: dureeIso(fiche.preparation_min),
    cookTime: dureeIso(fiche.cuisson_min),
    // Marinade ou repos compris, comme « + repos » sur la page.
    totalTime: dureeIso(minutes + (attente > ATTENTE_MAX ? attente : 0)),
    recipeYield: [String(fiche.portions), portions],
    recipeCategory: type,
    recipeCuisine: fiche.origine[0],
    keywords: fiche.mots_cles.filter((m) => !dejaDits.has(m.toLowerCase())).join(", "),
    ...(note && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: Math.round(note.moyenne * 10) / 10,
        ratingCount: note.avis,
      },
    }),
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
