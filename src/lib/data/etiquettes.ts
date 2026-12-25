import { ALLERGENES, type Entree } from "@/lib/contenu/lexique";
import { entreeDe, type Fiche } from "@/lib/contenu/schema";
import { bilanEtiquettes, type Bilan } from "@/lib/domain/etiquettes";
import { entreeParSlug } from "./lexique";
import { fichesOriginales } from "./recettes";

/** Allergènes et régime d'une fiche, calculés depuis ses ingrédients. */
export function bilanDe(fiche: Fiche): Bilan {
  return bilanEtiquettes(
    fiche.ingredients.flatMap((g) => g.liste.map((i) => ({ id: i.id, entree: entreeDe(i) }))),
    (slug) => entreeParSlug(slug, "fr"),
    ALLERGENES,
  );
}

/** Allergènes et régime d'un ingrédient du lexique, comme s'il était seul dans une fiche. */
export function bilanEntree(e: Entree): Bilan {
  return bilanEtiquettes([{ id: e.slug, entree: e.slug }], () => e, ALLERGENES);
}

/** Bilan des recettes trouvées par la recherche, qui ne connaît que leur adresse. */
export async function bilansParAdresse(
  trouvees: readonly { region_id: string | null; slug: string }[],
): Promise<Map<string, Bilan>> {
  const voulues = new Set(trouvees.map((r) => `${r.region_id}/${r.slug}`));
  const bilans = new Map<string, Bilan>();
  if (voulues.size === 0) return bilans;
  for (const f of await fichesOriginales()) {
    const adresse = `${f.region}/${f.slug}`;
    if (voulues.has(adresse)) bilans.set(adresse, bilanDe(f));
  }
  return bilans;
}
