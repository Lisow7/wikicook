/**
 * Liste de courses (CA7.2) : regroupée par rayon, un ingrédient présent dans 2 recettes n'apparaît
 * qu'une fois (quantités additionnées), le placard à part.
 * Module pur : le même calcul sert à la page et aux tests.
 */
import {
  RAYONS,
  valeur,
  vivants,
  type Carnet,
  type IngredientCourses,
  type Rayon,
} from "@/lib/appareil/carnet";
import { calculerDose, ecrireQuantite, type RegleDose, type Unite } from "./portions";

export interface ArticleCourses {
  /** Clé stable de l'article (pour la case cochée) : « oignon|piece », « libre:k3f9 ». */
  cle: string;
  entree?: string;
  nom: string;
  /** Quantité totale, déjà écrite (« 300 g », « 3 », « 1 et ½ c. à soupe ») ; vide = à goûter. */
  quantite: string;
  aGouter: boolean;
  /** Titres des recettes qui en ont besoin. */
  recettes: string[];
  facultatif: boolean;
  coche: boolean;
}

export interface ListeCourses {
  rayons: { rayon: Rayon; articles: ArticleCourses[] }[];
  placard: ArticleCourses[];
  /** Articles à acheter, non cochés. */
  restants: number;
}

type Famille = "g" | "ml" | Unite;
/** Grammes et millilitres s'additionnent quelle que soit l'unité d'origine (kg, cl, l). */
const BASE: Partial<Record<Unite, [Famille, number]>> = {
  g: ["g", 1],
  kg: ["g", 1000],
  ml: ["ml", 1],
  cl: ["ml", 10],
  l: ["ml", 1000],
};

const UNITES: Record<"fr" | "en", Record<string, readonly [string, string]>> = {
  fr: {
    g: ["g", "g"],
    ml: ["ml", "ml"],
    c_cafe: ["c. à café", "c. à café"],
    c_soupe: ["c. à soupe", "c. à soupe"],
    piece: ["", ""],
    pincee: ["pincée", "pincées"],
  },
  en: {
    g: ["g", "g"],
    ml: ["ml", "ml"],
    c_cafe: ["tsp", "tsp"],
    c_soupe: ["tbsp", "tbsp"],
    piece: ["", ""],
    pincee: ["pinch", "pinches"],
  },
};

const INSECABLE = " ";

/** Écrit une quantité additionnée : au-delà de 1 000 g (ou ml), en kg (ou l). */
export function ecrireTotal(quantite: number, famille: Famille, langue: "fr" | "en"): string {
  if (famille === "g" && quantite >= 1000)
    return `${ecrireQuantite(quantite / 1000, "kg", langue)}${INSECABLE}kg`;
  if (famille === "ml" && quantite >= 1000)
    return `${ecrireQuantite(quantite / 1000, "l", langue)}${INSECABLE}l`;
  const pluriel = langue === "fr" ? quantite >= 2 : quantite !== 1;
  const unite = UNITES[langue][famille]?.[pluriel ? 1 : 0] ?? "";
  const nombre = ecrireQuantite(quantite, famille, langue);
  return unite ? `${nombre}${INSECABLE}${unite}` : nombre;
}

interface Cumul {
  entree: string;
  famille: Famille;
  nom: string;
  pluriel?: string;
  total: number;
  aGouter: boolean;
  rayon: Rayon;
  placard: boolean;
  facultatif: boolean;
  recettes: string[];
}

export function cleArticle(entree: string, famille: string): string {
  return `${entree}|${famille}`;
}

/** Ingrédient d'une recette dans le placard ? Le choix de la personne l'emporte sur le placard de base. */
export function dansLePlacard(carnet: Carnet, i: Pick<IngredientCourses, "entree" | "placard">) {
  return valeur(carnet, "placard", i.entree) ?? i.placard;
}

export function listeDeCourses(carnet: Carnet, langue: "fr" | "en"): ListeCourses {
  const cumuls = new Map<string, Cumul>();
  const recettes = vivants(carnet, "courses").sort((a, b) => a[1].titre.localeCompare(b[1].titre));

  for (const [, r] of recettes) {
    const facteur = r.personnes / r.portions;
    for (const i of r.ingredients) {
      let dose;
      try {
        dose = calculerDose(
          { quantite: i.quantite, unite: i.unite as Unite, regle: i.regle as RegleDose },
          facteur,
        );
      } catch {
        continue;
      }
      const [famille, multiple] = BASE[dose.unite] ?? [dose.unite, 1];
      const cle = cleArticle(i.entree, famille);
      const c = cumuls.get(cle) ?? {
        entree: i.entree,
        famille,
        nom: i.nom,
        pluriel: i.pluriel,
        total: 0,
        aGouter: true,
        rayon: i.rayon,
        placard: i.placard,
        facultatif: true,
        recettes: [],
      };
      c.total += dose.quantite * multiple;
      // Une seule recette qui en demande une vraie dose suffit à l'écrire.
      c.aGouter &&= dose.aGouter;
      c.facultatif &&= i.facultatif;
      if (!c.recettes.includes(r.titre)) c.recettes.push(r.titre);
      cumuls.set(cle, c);
    }
  }

  const parRayon = new Map<Rayon, ArticleCourses[]>(RAYONS.map((r) => [r, []]));
  const placard: ArticleCourses[] = [];
  let restants = 0;

  for (const [cle, c] of cumuls) {
    const total = Number(c.total.toFixed(3));
    const pluriel = c.famille === "piece" && total >= 2 && c.pluriel;
    const article: ArticleCourses = {
      cle,
      entree: c.entree,
      nom: pluriel || c.nom,
      quantite: c.aGouter ? "" : ecrireTotal(total, c.famille, langue),
      aGouter: c.aGouter,
      recettes: c.recettes,
      facultatif: c.facultatif,
      coche: valeur(carnet, "coche", cle) === true,
    };
    if (dansLePlacard(carnet, c)) {
      placard.push(article);
    } else {
      parRayon.get(c.rayon)?.push(article);
      if (!article.coche) restants++;
    }
  }

  for (const [cle, l] of vivants(carnet, "libre")) {
    const coche = valeur(carnet, "coche", `libre:${cle}`) === true;
    parRayon.get("autre")?.push({
      cle: `libre:${cle}`,
      nom: l.nom,
      quantite: "",
      aGouter: false,
      recettes: [],
      facultatif: false,
      coche,
    });
    if (!coche) restants++;
  }

  const tri = (a: ArticleCourses, b: ArticleCourses) =>
    Number(a.coche) - Number(b.coche) || a.nom.localeCompare(b.nom, langue);
  return {
    rayons: RAYONS.map((rayon) => ({
      rayon,
      articles: (parRayon.get(rayon) ?? []).sort(tri),
    })).filter((r) => r.articles.length > 0),
    placard: placard.sort(tri),
    restants,
  };
}

/** La liste en texte, pour la partager (SMS, notes) : seulement ce qui reste à acheter. */
export function listeEnTexte(
  liste: ListeCourses,
  nomsRayons: Record<Rayon, string>,
  aGouter: string,
): string {
  return liste.rayons
    .map((r) => {
      const lignes = r.articles
        .filter((a) => !a.coche)
        .map(
          (a) => `- ${a.nom}${a.quantite ? ` : ${a.quantite}` : a.aGouter ? ` (${aGouter})` : ""}`,
        );
      return lignes.length ? `${nomsRayons[r.rayon]}\n${lignes.join("\n")}` : "";
    })
    .filter(Boolean)
    .join("\n\n");
}
