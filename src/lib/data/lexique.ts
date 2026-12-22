import "server-only";
import { join } from "node:path";
import { cache } from "react";
import { ingredientsSansEntree } from "@/lib/contenu/indexRecherche";
import { CATEGORIES, type Categorie, type Entree } from "@/lib/contenu/lexique";
import { lireLexique, type Lexique } from "@/lib/contenu/lireLexique";
import { entreeDe, type Fiche } from "@/lib/contenu/schema";
import { fichesDuDepot, toutesLesFiches } from "./recettes";

/**
 * Accès au lexique (F5) : comme les fiches, les fichiers de `content/lexique/` sont la source
 * jusqu'à l'éditeur du site (jalon 5). Ils sont lus et validés à la construction : pages statiques.
 * La construction échoue si un ingrédient d'une fiche du dépôt n'a pas son entrée (CA5.4 : chacun
 * est un lien). Une fiche modifiée dans le site peut citer un ingrédient hors lexique : la
 * relecture le signale (alerte « ingrédient non relié ») et la fiche l'affiche sans lien.
 */
export const leLexique = cache((): Lexique => {
  const lexique = lireLexique(join(process.cwd(), "content", "lexique"));
  const manques = ingredientsSansEntree(fichesDuDepot(), lexique.entrees);
  if (manques.length) throw new Error(manques.join("\n"));
  return lexique;
});

export function entreeParSlug(slug: string): Entree | undefined {
  return leLexique().entrees.find((e) => e.slug === slug);
}

export function estCategorie(slug: string): slug is Categorie {
  return (CATEGORIES as readonly string[]).includes(slug);
}

/** Les entrées d'une catégorie, de A à Z (ordre français, accents compris). */
export function entreesDe(categorie: Categorie): Entree[] {
  const ordre = new Intl.Collator("fr", { sensitivity: "base" });
  return leLexique()
    .entrees.filter((e) => e.categorie === categorie)
    .sort((a, b) => ordre.compare(a.nom, b.nom));
}

/** Les fiches qui utilisent une entrée du lexique. */
export async function fichesAvec(slug: string): Promise<Fiche[]> {
  return (await toutesLesFiches()).filter((f) =>
    f.ingredients.some((g) => g.liste.some((i) => entreeDe(i) === slug)),
  );
}
