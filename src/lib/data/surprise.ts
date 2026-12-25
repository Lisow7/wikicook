import "server-only";
import { PLATS_DESSINES } from "@/lib/contenu/dessins";
import { regionParId, type Langue } from "@/lib/contenu/regions";
import { paysDe } from "@/lib/domain/pays";
import { enviesDe, raisonDe, TYPES_SURPRISE } from "@/lib/domain/envies";
import { bilanDe } from "./etiquettes";
import { toutesLesFiches } from "./recettes";

/**
 * Les plats qui peuvent se trouver sous la cloche. Une assiette vide ne surprend personne : une
 * recette sans dessin attend le sien. Les envies se lisent dans la version française, la même
 * pour tous.
 */
export async function lesSurprises(langue: Langue) {
  const envies = new Map(
    (await toutesLesFiches("fr")).map((f) => [`${f.region}/${f.slug}`, enviesDe(f)]),
  );
  return (await toutesLesFiches(langue)).flatMap((f) => {
    const region = regionParId(f.region);
    if (!region || !TYPES_SURPRISE.includes(f.type) || !PLATS_DESSINES.includes(f.slug)) return [];
    const siennes = envies.get(`${f.region}/${f.slug}`) ?? [];
    return {
      slug: f.slug,
      titre: f.titre,
      langue: f.langue,
      region,
      pays: paysDe(f.origine, f.langue)[0] ?? f.origine[0]!,
      envies: siennes,
      raison: raisonDe(f, siennes),
      bilan: bilanDe(f),
    };
  });
}
