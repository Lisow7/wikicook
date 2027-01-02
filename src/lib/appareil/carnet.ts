/**
 * Mon carnet (F7) : favoris, collections, courses et « déjà cuisiné », gardés sur l'appareil.
 *
 * Tout est rangé en éléments indépendants (`genre:clé`), chacun avec sa date de modification.
 * Une suppression laisse une trace (`v: null`) : c'est ce qui permettra, avec un compte, de fusionner
 * deux appareils élément par élément, la modification la plus récente l'emportant (CA7.3, CA7.4).
 * Ce qu'on relit est vérifié genre par genre, car le stockage du navigateur peut contenir n'importe quoi.
 */
import { recetteValide, type RecetteEnCours } from "./cuisine";
import { changer, ecrire, lire } from "./stockage";
import { personnesValides } from "./table";

export const GENRES = [
  "favori",
  "collection",
  "courses",
  "coche",
  "placard",
  "libre",
  "cuisine",
  "table",
  "encours",
  "semaine",
] as const;
export type Genre = (typeof GENRES)[number];

/** Une fiche : « asie-du-sud/dal-tadka » (identifiant de région, jamais traduit). */
export type IdFiche = string;

export interface RecetteGardee {
  titre: string;
  region: string;
  slug: string;
}

export interface Favori extends RecetteGardee {
  ajouteLe: number;
}

export interface Collection {
  nom: string;
  fiches: IdFiche[];
}

/** Rayon d'un article de courses : la catégorie de l'ingrédient dans le lexique, ou « autre ». */
export const RAYONS = ["fruits-et-legumes", "herbes-et-epices", "ingredients", "autre"] as const;
export type Rayon = (typeof RAYONS)[number];

export interface IngredientCourses {
  /** Entrée du lexique (« oignon ») : c'est elle qui additionne les recettes entre elles. */
  entree: string;
  nom: string;
  pluriel?: string;
  quantite: number;
  unite: string;
  regle: string;
  rayon: Rayon;
  /** Fait partie du placard de base (sel, huile…) : rangé d'office dans « déjà dans mon placard ». */
  placard: boolean;
  facultatif: boolean;
}

export interface RecetteCourses extends RecetteGardee {
  langue: "fr" | "en";
  portions: number;
  personnes: number;
  ingredients: IngredientCourses[];
}

export interface ArticleLibre {
  nom: string;
}

export interface Cuisinee extends RecetteGardee {
  fois: number;
  derniere: number;
  personnes: number;
}

/** « Ma semaine » : sept soirs, du lundi au dimanche. */
export interface Semaine {
  /** `null` : on ne cuisine pas. `reste` : les restes d'un soir d'avant. */
  soirs: ({ fiche: IdFiche; reste?: true } | null)[];
  /** Recettes que la semaine a mises dans les courses : la suivante les remplace. */
  courses: IdFiche[];
}

/** Ce que contient la valeur d'un élément, genre par genre (`null` = supprimé). */
export interface Valeurs {
  favori: Favori;
  collection: Collection;
  courses: RecetteCourses;
  coche: true;
  /** Choix de la personne pour un ingrédient : `true` = je l'ai, `false` = à acheter. */
  placard: boolean;
  libre: ArticleLibre;
  cuisine: Cuisinee;
  table: { personnes: number };
  encours: RecetteEnCours;
  semaine: Semaine;
}

export interface Element<G extends Genre = Genre> {
  v: Valeurs[G] | null;
  /** Date de la dernière modification (ms) : la plus récente l'emporte. */
  t: number;
}

/** Le carnet tel qu'il est gardé : `"genre:clé"` → élément. */
export type Carnet = Record<string, Element>;

const CLE = "carnet";
const MAX_ELEMENTS = 2000;

const texte = (v: unknown, max: number): v is string =>
  typeof v === "string" && v.trim().length > 0 && v.length <= max;
const entier = (v: unknown, min: number, max: number): v is number =>
  typeof v === "number" && Number.isInteger(v) && v >= min && v <= max;
const adresse = (v: unknown): v is string =>
  typeof v === "string" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(v) && v.length <= 80;

export const estIdFiche = (v: unknown): v is IdFiche =>
  typeof v === "string" &&
  v.length <= 120 &&
  /^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/.test(v);

function recetteGardee(v: Record<string, unknown>): RecetteGardee | null {
  if (!texte(v.titre, 120) || !adresse(v.region) || !adresse(v.slug)) return null;
  return { titre: v.titre, region: v.region, slug: v.slug };
}

function ingredientCourses(v: unknown): IngredientCourses | null {
  if (typeof v !== "object" || v === null) return null;
  const i = v as Record<string, unknown>;
  if (
    !adresse(i.entree) ||
    !texte(i.nom, 80) ||
    typeof i.quantite !== "number" ||
    !(i.quantite > 0 && i.quantite < 100000) ||
    !texte(i.unite, 10) ||
    !texte(i.regle, 20) ||
    !RAYONS.includes(i.rayon as Rayon)
  ) {
    return null;
  }
  return {
    entree: i.entree,
    nom: i.nom,
    ...(texte(i.pluriel, 80) ? { pluriel: i.pluriel } : {}),
    quantite: i.quantite,
    unite: i.unite,
    regle: i.regle,
    rayon: i.rayon as Rayon,
    placard: i.placard === true,
    facultatif: i.facultatif === true,
  };
}

/** Vérifie la valeur d'un élément selon son genre ; `undefined` = invalide (élément ignoré). */
export function valeurValide<G extends Genre>(genre: G, v: unknown): Valeurs[G] | null | undefined {
  if (v === null) return null;
  if (typeof v !== "object" && genre !== "coche" && genre !== "placard") return undefined;
  const o = (typeof v === "object" ? v : {}) as Record<string, unknown>;
  switch (genre) {
    case "favori": {
      const r = recetteGardee(o);
      if (!r || typeof o.ajouteLe !== "number") return undefined;
      return { ...r, ajouteLe: o.ajouteLe } as Valeurs[G];
    }
    case "collection": {
      if (!texte(o.nom, 60) || !Array.isArray(o.fiches)) return undefined;
      const fiches = [...new Set(o.fiches.filter(estIdFiche))].slice(0, 500);
      return { nom: o.nom.trim(), fiches } as Valeurs[G];
    }
    case "courses": {
      const r = recetteGardee(o);
      if (
        !r ||
        (o.langue !== "fr" && o.langue !== "en") ||
        !entier(o.portions, 1, 50) ||
        !entier(o.personnes, 1, 50) ||
        !Array.isArray(o.ingredients)
      ) {
        return undefined;
      }
      const ingredients = o.ingredients
        .map(ingredientCourses)
        .filter((i): i is IngredientCourses => i !== null)
        .slice(0, 100);
      return {
        ...r,
        langue: o.langue,
        portions: o.portions,
        personnes: o.personnes,
        ingredients,
      } as Valeurs[G];
    }
    case "coche":
      return v === true ? (true as Valeurs[G]) : undefined;
    case "placard":
      return typeof v === "boolean" ? (v as Valeurs[G]) : undefined;
    case "libre":
      return texte(o.nom, 80) ? ({ nom: o.nom.trim() } as Valeurs[G]) : undefined;
    case "cuisine": {
      const r = recetteGardee(o);
      if (
        !r ||
        !entier(o.fois, 1, 100000) ||
        typeof o.derniere !== "number" ||
        !entier(o.personnes, 1, 50)
      ) {
        return undefined;
      }
      return { ...r, fois: o.fois, derniere: o.derniere, personnes: o.personnes } as Valeurs[G];
    }
    case "table": {
      const personnes = personnesValides(o.personnes);
      return personnes === null ? undefined : ({ personnes } as Valeurs[G]);
    }
    case "semaine": {
      if (!Array.isArray(o.soirs) || o.soirs.length !== 7) return undefined;
      const soirs = o.soirs.map((s: { fiche?: unknown; reste?: unknown } | null) =>
        estIdFiche(s?.fiche)
          ? { fiche: s.fiche, ...(s.reste === true ? { reste: true } : {}) }
          : null,
      );
      const courses = Array.isArray(o.courses) ? o.courses.filter(estIdFiche).slice(0, 7) : [];
      return { soirs, courses } as Valeurs[G];
    }
    case "encours":
      return (recetteValide(o, Date.now()) ?? undefined) as Valeurs[G] | undefined;
  }
  return undefined;
}

export function separer(cleComplete: string): [Genre, string] | null {
  const i = cleComplete.indexOf(":");
  if (i < 1) return null;
  const genre = cleComplete.slice(0, i) as Genre;
  const cle = cleComplete.slice(i + 1);
  if (!GENRES.includes(genre) || cle.length === 0 || cle.length > 200) return null;
  return [genre, cle];
}

/** Garde seulement les éléments bien formés. */
export function carnetValide(valeur: unknown): Carnet {
  if (typeof valeur !== "object" || valeur === null || Array.isArray(valeur)) return {};
  const propre: Carnet = {};
  let n = 0;
  for (const [k, e] of Object.entries(valeur as Record<string, unknown>)) {
    if (n >= MAX_ELEMENTS) break;
    const s = separer(k);
    if (!s || typeof e !== "object" || e === null) continue;
    const { v, t } = e as { v?: unknown; t?: unknown };
    if (typeof t !== "number" || !Number.isFinite(t)) continue;
    const valide = valeurValide(s[0], v);
    if (valide === undefined) continue;
    propre[k] = { v: valide, t };
    n++;
  }
  return propre;
}

/**
 * Réunit deux carnets sans rien perdre (CA7.3, CA7.4) : élément par élément (un favori, un article,
 * une collection), le plus récent l'emporte, jamais la liste entière.
 */
export function fusionner(a: Carnet, b: Carnet): Carnet {
  const resultat: Carnet = { ...a };
  for (const [k, eb] of Object.entries(b)) {
    const ea = resultat[k];
    if (!ea || eb.t > ea.t) resultat[k] = eb;
  }
  return resultat;
}

/** Les éléments vivants d'un genre, avec leur clé. */
export function vivants<G extends Genre>(carnet: Carnet, genre: G): [string, Valeurs[G]][] {
  const prefixe = `${genre}:`;
  const liste: [string, Valeurs[G]][] = [];
  for (const [k, e] of Object.entries(carnet)) {
    if (k.startsWith(prefixe) && e.v !== null)
      liste.push([k.slice(prefixe.length), e.v as Valeurs[G]]);
  }
  return liste;
}

export function valeur<G extends Genre>(carnet: Carnet, genre: G, cle: string): Valeurs[G] | null {
  return (carnet[`${genre}:${cle}`]?.v as Valeurs[G] | undefined) ?? null;
}

/** Une modification : poser une valeur, ou `null` pour supprimer. */
export function poser<G extends Genre>(
  carnet: Carnet,
  genre: G,
  cle: string,
  v: Valeurs[G] | null,
  maintenant: number,
): Carnet {
  const k = `${genre}:${cle}`;
  // Supprimer ce qui n'existe pas ne laisse aucune trace.
  if (v === null && !carnet[k]) return carnet;
  // L'horloge de l'appareil peut reculer : une modification passe toujours après la précédente.
  const t = Math.max(maintenant, (carnet[k]?.t ?? 0) + 1);
  return { ...carnet, [k]: { v, t } };
}

// --- Stockage --------------------------------------------------------------------------------

type Ecouteur = (carnet: Carnet) => void;
const ecouteurs = new Set<Ecouteur>();

/** Prévient les composants de la page à chaque modification (le carnet et l'en-tête). */
export function ecouter(f: Ecouteur): () => void {
  ecouteurs.add(f);
  return () => ecouteurs.delete(f);
}

/** Dernier carnet connu : ce que la page montre si l'appareil refuse de lire ou d'écrire. */
let connu: Carnet = {};

export async function lireCarnet(): Promise<Carnet> {
  const lu = await lire(CLE);
  if (lu !== null) connu = carnetValide(lu);
  return lu === null ? {} : connu;
}

/**
 * Lit, applique la modification et réécrit, d'un seul tenant. Renvoie le nouveau carnet. Si l'appareil
 * ne répond pas, un second essai ; s'il échoue aussi, la page montre le geste, mais rien n'est écrit
 * par-dessus le carnet gardé.
 */
export async function modifier(
  transformer: (c: Carnet, maintenant: number) => Carnet,
): Promise<Carnet> {
  const ecrireUneFois = () =>
    changer(CLE, (lu) => transformer(carnetValide(lu), Date.now())) as Promise<Carnet>;
  const nouveau = await ecrireUneFois()
    .catch(ecrireUneFois)
    .catch(() => transformer(connu, Date.now()));
  connu = nouveau;
  ecouteurs.forEach((f) => f(nouveau));
  return nouveau;
}

export async function remplacerCarnet(carnet: Carnet): Promise<void> {
  await ecrire(CLE, carnet);
  connu = carnet;
  ecouteurs.forEach((f) => f(carnet));
}
