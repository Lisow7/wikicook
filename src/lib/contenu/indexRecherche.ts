/**
 * Ce que la recherche (F4), « avec ce que j'ai » (CA4.4) et les remplacements (F6) lisent en base.
 * Calculé à partir des fiches et du lexique, puis importé par `scripts/contenu/importer-sql.mts`.
 * Tout est pur : aucun accès disque ni réseau, pour être testé simplement.
 */
import { normaliser } from "../domain/normaliser.ts";
import { estIngredient, type Entree } from "./lexique.ts";
import { nomsDeRecherche, type CopieWikidata } from "./lireLexique.ts";
import { REGIONS } from "./regions.ts";
import { entreeDe, type Fiche } from "./schema.ts";
import { traduireEntree, type Textes } from "./traduction.ts";

export const GENRES = ["recette", "ingredient", "mot", "remplacement", "region"] as const;
export type Genre = (typeof GENRES)[number];

export type Document = {
  genre: Genre;
  slug: string;
  titre: string;
  sousTitre: string;
  /** Noms affichables (le titre d'abord), dans le même ordre que `noms`. */
  libelles: string[];
  /** Les mêmes noms, normalisés : une saisie égale à l'un d'eux est le meilleur résultat. */
  noms: string[];
  /** Tout ce qui peut faire trouver le document, normalisé, en un seul texte. */
  termes: string;
  region: string | null;
  donnees: Record<string, string | number | boolean | null>;
};

function doc(
  d: Omit<Document, "noms" | "termes" | "libelles"> & { libelles: string[]; extra?: string[] },
): Document {
  const vus = new Set<string>();
  const libelles: string[] = [];
  const noms: string[] = [];
  for (const l of d.libelles) {
    const n = normaliser(l);
    if (!n || vus.has(n)) continue;
    vus.add(n);
    libelles.push(l);
    noms.push(n);
  }
  const termes = [...noms, ...(d.extra ?? []).map(normaliser)].filter(Boolean).join(" ");
  const reste = { ...d };
  delete reste.extra;
  return { ...reste, libelles, noms, termes };
}

/** Les ingrédients distincts d'une fiche, par entrée du lexique (l'ail du masala et du tadka = ail). */
export function ingredientsDeFiche(
  fiche: Fiche,
): { entree: string; facultatif: boolean; aGouter: boolean }[] {
  const parEntree = new Map<string, { entree: string; facultatif: boolean; aGouter: boolean }>();
  for (const i of fiche.ingredients.flatMap((g) => g.liste)) {
    const entree = entreeDe(i);
    const deja = parEntree.get(entree);
    const aGouter = i.regle === "a_gouter";
    if (!deja) parEntree.set(entree, { entree, facultatif: i.facultatif, aGouter });
    else {
      deja.facultatif &&= i.facultatif;
      deja.aGouter &&= aGouter;
    }
  }
  return [...parEntree.values()];
}

/** Ingrédients de fiche sans entrée du lexique (doit rester vide : chaque ingrédient est un lien). */
export function ingredientsSansEntree(fiches: Fiche[], entrees: Entree[]): string[] {
  const parSlug = new Map(entrees.map((e) => [e.slug, e]));
  return fiches.flatMap((f) =>
    f.ingredients
      .flatMap((g) => g.liste)
      .flatMap((i) => {
        const e = parSlug.get(entreeDe(i));
        if (!e) return [`${f.slug} : « ${i.id} » n’a pas d’entrée dans le lexique`];
        if (!estIngredient(e.categorie))
          return [`${f.slug} : « ${i.id} » renvoie vers un mot qui n’est pas un ingrédient`];
        return [];
      }),
  );
}

/** `traductions` : les textes anglais, pour trouver un mot du lexique par son nom anglais. */
export function documents(
  fiches: Fiche[],
  entrees: Entree[],
  copie: CopieWikidata,
  traductions: ReadonlyMap<string, Textes> = new Map(),
): Document[] {
  const parSlug = new Map(entrees.map((e) => [e.slug, e]));
  const docs: Document[] = [];

  for (const f of fiches) {
    const region = REGIONS.find((r) => r.id === f.region);
    docs.push(
      doc({
        genre: "recette",
        slug: f.slug,
        titre: f.titre,
        sousTitre: f.accroche,
        libelles: [f.titre, ...(f.nom_origine?.transcription ? [f.nom_origine.transcription] : [])],
        extra: [
          ...f.origine,
          ...f.mots_cles,
          ...(region ? [region.fr.nom, region.en.nom] : []),
          ...f.ingredients.flatMap((g) =>
            g.liste.map((i) => parSlug.get(entreeDe(i))?.nom ?? i.nom),
          ),
        ],
        region: f.region,
        donnees: {
          origine: f.origine.join(" · "),
          minutes: f.preparation_min + f.cuisson_min,
          statut: f.statut,
          niveau: f.niveau,
          prix: f.prix,
        },
      }),
    );
  }

  for (const e of entrees) {
    const ingredient = estIngredient(e.categorie);
    const en = traduireEntree(e, traductions.get(`lexique/${e.slug}`) ?? new Map());
    const noms = nomsDeRecherche(e, copie);
    if (en) noms.push(en.nom, ...en.autres_noms.map((n) => n.texte));
    docs.push(
      doc({
        genre: ingredient ? "ingredient" : "mot",
        slug: e.slug,
        titre: e.nom,
        sousTitre: e.definition,
        libelles: noms,
        region: null,
        donnees: {
          categorie: e.categorie,
          statut: e.statut,
          aussi: e.autres_noms
            .slice(0, 3)
            .map((n) => n.texte)
            .join(", "),
          peutContenir: (e.allergenes?.peut_contenir ?? []).join(","),
          contient: (e.allergenes?.contient ?? []).join(","),
        },
      }),
    );
    const premier = e.remplacer[0];
    if (premier) {
      docs.push(
        doc({
          genre: "remplacement",
          slug: e.slug,
          titre: e.nom,
          sousTitre:
            premier.ratio && premier.pour
              ? `${premier.texte} (${premier.pour} → ${premier.ratio})`
              : premier.texte,
          libelles: noms,
          extra: e.remplacer.map((r) => r.texte),
          region: null,
          donnees: { options: e.remplacer.length },
        }),
      );
    }
  }

  for (const r of REGIONS) {
    const nb = fiches.filter((f) => f.region === r.id).length;
    docs.push(
      doc({
        genre: "region",
        slug: r.id,
        titre: r.fr.nom,
        sousTitre: "",
        libelles: [r.fr.nom, r.en.nom],
        extra: fiches.filter((f) => f.region === r.id).flatMap((f) => f.origine),
        region: r.id,
        donnees: { recettes: nb },
      }),
    );
  }
  return docs;
}
