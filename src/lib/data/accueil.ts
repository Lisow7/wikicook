import "server-only";
import { INGREDIENTS_DESSINES, PLATS_DESSINES } from "@/lib/contenu/dessins";
import { regionParId, type Langue } from "@/lib/contenu/regions";
import { entreeDe, type Fiche } from "@/lib/contenu/schema";
import { choixDe, dureesDe } from "@/lib/domain/choix";
import { boucler, jourDe, ordreDuJour, premierePhrase } from "@/lib/domain/plateau";
import { bilanDe } from "./etiquettes";
import { entreeParSlug, leLexique } from "./lexique";
import { toutesLesFiches } from "./recettes";

const estDessinee = (f: { slug: string }) => PLATS_DESSINES.includes(f.slug);

function resume(f: Fiche) {
  const bilan = bilanDe(f);
  const durees = dureesDe(f);
  // Les mots du lexique cités par la fiche : ses ingrédients.
  const mots = new Set(f.ingredients.flatMap((g) => g.liste.flatMap((i) => entreeDe(i) ?? [])));
  return {
    slug: f.slug,
    titre: f.titre,
    region: regionParId(f.region)!,
    lieu: f.origine.slice(0, 2).join(", "),
    minutes: durees.minutes,
    bilan,
    choix: choixDe({ ...durees, prix: f.prix, regime: bilan.regime }),
    avec: INGREDIENTS_DESSINES.filter((i) => mots.has(i)),
    mene: (mot: string) => mots.has(mot) || f.mots_cles.includes(mot),
  };
}

/**
 * « Le mot du jour » : un mot du lexique qui mène à une recette dessinée. Ni sel ni tomate : les
 * mots de tous les jours n'apprennent rien.
 */
function motDuJour(fiches: ReturnType<typeof resume>[], jour: number, langue: Langue) {
  const connus: readonly string[] = INGREDIENTS_DESSINES;
  const mots = leLexique(langue)
    .entrees.filter(
      (e) => !e.placard && e.categorie !== "fruits-et-legumes" && !connus.includes(e.slug),
    )
    .map(({ slug, nom, definition }) => ({
      slug,
      nom,
      definition: premierePhrase(definition),
      recette: fiches.find((f) => estDessinee(f) && f.mene(slug)),
    }))
    .filter((m) => m.recette);
  return mots[boucler(jour, mots.length)];
}

/** Tout ce que l'accueil montre, dans l'ordre du jour : il change chaque jour, sans rien compter. */
export async function lAccueil(langue: Langue, maintenant = new Date()) {
  const jour = jourDe(maintenant);
  const toutes = await toutesLesFiches(langue);
  // Une recette pas encore dessinée passe après les autres : l'assiette vide n'accueille personne.
  const fiches = [
    ...ordreDuJour(toutes.filter(estDessinee), jour),
    ...ordreDuJour(
      toutes.filter((f) => !estDessinee(f)),
      jour,
    ),
  ].map(resume);
  return {
    fiches,
    ingredients: INGREDIENTS_DESSINES.map((slug) => ({
      slug,
      nom: entreeParSlug(slug, langue)?.nom ?? slug,
    })),
    mot: motDuJour(fiches, jour, langue),
  };
}
