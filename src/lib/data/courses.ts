import "server-only";
import type { IngredientCourses, Rayon } from "@/lib/appareil/carnet";
import { entreeDe, type Fiche } from "@/lib/contenu/schema";
import { entreeParSlug } from "./lexique";

/** Ce que « Aux courses » range dans la liste : rayon et placard viennent du lexique (CA7.2). */
export function ingredientsCourses(fiche: Fiche): IngredientCourses[] {
  return fiche.ingredients.flatMap((g) =>
    g.liste.map((i) => {
      const e = entreeParSlug(entreeDe(i), fiche.langue);
      const rayon: Rayon =
        e?.categorie === "fruits-et-legumes" ||
        e?.categorie === "herbes-et-epices" ||
        e?.categorie === "ingredients"
          ? e.categorie
          : "autre";
      return {
        entree: entreeDe(i),
        nom: i.nom,
        ...(i.pluriel ? { pluriel: i.pluriel } : {}),
        quantite: i.quantite,
        unite: i.unite,
        regle: i.regle,
        rayon,
        placard: e?.placard ?? false,
        facultatif: i.facultatif,
      };
    }),
  );
}
