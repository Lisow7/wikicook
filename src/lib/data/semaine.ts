import "server-only";
import type { RecetteCourses } from "@/lib/appareil/carnet";
import { PLATS_DESSINES } from "@/lib/contenu/dessins";
import { regionParId, type Langue } from "@/lib/contenu/regions";
import { dureesDe } from "@/lib/domain/choix";
import { joursDeGarde, pasPour } from "@/lib/domain/etiquettes";
import { ingredientsCourses } from "./courses";
import { bilanDe } from "./etiquettes";
import { toutesLesFiches } from "./recettes";

/** Un repas : ni entrée, ni dessert. Une recette sans dessin attend le sien. */
const plats = async (langue: Langue) =>
  (await toutesLesFiches(langue)).filter(
    (f) => f.type === "plat" && regionParId(f.region) && PLATS_DESSINES.includes(f.slug),
  );

/** Les plats de « Ma semaine ». La conservation se lit dans la version française, pour tous. */
export async function lesPlatsDuSoir(langue: Langue) {
  const garde = new Map((await plats("fr")).map((f) => [f.slug, joursDeGarde(f.conservation)]));
  return (await plats(langue)).map((f) => {
    const bilan = bilanDe(f);
    return {
      id: `${f.region}/${f.slug}`,
      slug: f.slug,
      titre: f.titre,
      langue: f.langue,
      region: f.region,
      ...dureesDe(f),
      chair: bilan.regime === null,
      garde: garde.get(f.slug) ?? 0,
      pasPour: pasPour(bilan),
    };
  });
}

/** Ce qu'il faut acheter pour chacun de ces plats, prêt à entrer dans le carnet. */
export async function lesCourses(
  langue: Langue,
): Promise<Record<string, Omit<RecetteCourses, "personnes">>> {
  return Object.fromEntries(
    (await plats(langue)).map((f) => [
      `${f.region}/${f.slug}`,
      {
        titre: f.titre,
        region: f.region,
        slug: f.slug,
        langue: f.langue,
        portions: f.portions,
        ingredients: ingredientsCourses(f),
      },
    ]),
  );
}
