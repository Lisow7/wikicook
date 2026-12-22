import type { Genre } from "@/lib/contenu/indexRecherche";
import { regionParId, type Langue } from "@/lib/contenu/regions";

/** Adresse (typée, traduite par next-intl) d'un résultat de recherche. */
export function lienResultat(
  r: { genre: Genre; slug: string; region_id: string | null },
  langue: Langue,
) {
  switch (r.genre) {
    case "recette": {
      const region = regionParId(r.region_id ?? "");
      return {
        pathname: "/recettes/[region]/[slug]" as const,
        params: { region: region?.[langue].slug ?? "", slug: r.slug },
      };
    }
    case "region":
      return {
        pathname: "/recettes/[region]" as const,
        params: { region: regionParId(r.slug)?.[langue].slug ?? r.slug },
      };
    case "remplacement":
      return { pathname: "/lexique/[slug]" as const, params: { slug: r.slug }, hash: "remplacer" };
    default:
      return { pathname: "/lexique/[slug]" as const, params: { slug: r.slug } };
  }
}
