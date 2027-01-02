/**
 * Import des fiches d'amorçage en base (SPEC § 6.4) : écrit sur la sortie standard un script SQL
 * à passer à psql. Il est rejouable : une fiche inchangée ne crée pas de nouvelle version.
 *   npm run -s contenu:sql | psql "$URL" -v ON_ERROR_STOP=1
 */
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { documents, type Document } from "../../src/lib/contenu/indexRecherche.ts";
import type { Entree } from "../../src/lib/contenu/lexique.ts";
import { lireFiches } from "../../src/lib/contenu/lire.ts";
import { lireLexique, type CopieWikidata } from "../../src/lib/contenu/lireLexique.ts";
import { lireTraductions } from "../../src/lib/contenu/lireTraductions.ts";
import { REGIONS } from "../../src/lib/contenu/regions.ts";
import type { Fiche } from "../../src/lib/contenu/schema.ts";
import type { Textes } from "../../src/lib/contenu/traduction.ts";

const STATUTS = { brouillon: "draft", a_relire: "to_review", verifiee: "verified" } as const;
const NIVEAUX = { facile: "easy", moyen: "medium", difficile: "hard" } as const;

/** Littéral SQL : seules les apostrophes sont à doubler (standard_conforming_strings = on). */
export function litteral(valeur: string): string {
  if (valeur.includes("\0")) throw new Error("caractère nul interdit");
  return `'${valeur.replaceAll("'", "''")}'`;
}

export function empreinte(contenu: unknown): string {
  return createHash("sha256").update(JSON.stringify(contenu)).digest("hex");
}

const nul = (v: string | undefined) => (v === undefined ? "null" : litteral(v));
const tableau = (liste: string[]) => `array[${liste.map(litteral).join(", ")}]::text[]`;
const STATUTS_LEXIQUE = { brouillon: "draft", a_relire: "to_review" } as const;

export function sqlEntree(e: Entree): string {
  const bool = (v: boolean | undefined) => (v === undefined ? "null" : String(v));
  return `insert into public.glossary_entries (slug, category, status, name, wikidata_qid, pantry,
  vegetarian, vegan, allergens_contains, allergens_may_contain, content, content_hash)
values (${litteral(e.slug)}, ${litteral(e.categorie)}, ${litteral(STATUTS_LEXIQUE[e.statut])},
  ${litteral(e.nom)}, ${nul(e.wikidata)}, ${e.placard}, ${bool(e.vegetarien)}, ${bool(e.vegan)},
  ${tableau(e.allergenes?.contient ?? [])}, ${tableau(e.allergenes?.peut_contenir ?? [])},
  ${litteral(JSON.stringify(e))}::jsonb, ${litteral(empreinte(e))})
on conflict (slug) do update set category = excluded.category, status = excluded.status,
  name = excluded.name, wikidata_qid = excluded.wikidata_qid, pantry = excluded.pantry,
  vegetarian = excluded.vegetarian, vegan = excluded.vegan,
  allergens_contains = excluded.allergens_contains,
  allergens_may_contain = excluded.allergens_may_contain, content = excluded.content,
  content_hash = excluded.content_hash
where public.glossary_entries.content_hash is distinct from excluded.content_hash;
`;
}

export function sqlRemplacements(e: Entree): string {
  return e.remplacer
    .map(
      (
        r,
        i,
      ) => `insert into public.substitutions (from_slug, position, to_slugs, omit, label, amount_from, amount_to, effect)
values (${litteral(e.slug)}, ${i}, ${tableau(r.par)}, ${r.omettre}, ${litteral(r.texte)}, ${nul(r.pour)}, ${nul(r.ratio)}, ${litteral(r.effet)});
`,
    )
    .join("");
}

export function sqlDocument(d: Document): string {
  return `insert into public.search_entries (kind, slug, title, subtitle, labels, names, terms, region_id, data)
values (${litteral(d.genre)}, ${litteral(d.slug)}, ${litteral(d.titre)}, ${litteral(d.sousTitre)},
  ${tableau(d.libelles)}, ${tableau(d.noms)}, ${litteral(d.termes)}, ${nul(d.region ?? undefined)},
  ${litteral(JSON.stringify(d.donnees))}::jsonb);
`;
}

/**
 * Une fiche du dépôt n'est importée que tant qu'elle n'a pas été modifiée dans le site
 * (jalon 5 : ensuite, la base fait foi et le fichier n'est plus lu ; un avis le signale).
 */
export function sqlFiche(fiche: Fiche): string {
  const hash = empreinte(fiche);
  const slug = litteral(fiche.slug);
  // Ce texte précis a été masqué par l'administrateur : l'import ne le remet pas en ligne.
  const pasMasquee = (id: string) => `not exists (
  select 1 from public.recipe_versions m
  where m.recipe_id = ${id} and m.content_hash = ${litteral(hash)} and m.hidden_at is not null)`;
  return `
insert into public.recipes (slug, region_id, status, servings, prep_min, cook_min, level, price)
values (${slug}, ${litteral(fiche.region)}, ${litteral(STATUTS[fiche.statut])},
        ${fiche.portions}, ${fiche.preparation_min}, ${fiche.cuisson_min},
        ${litteral(NIVEAUX[fiche.niveau])}, ${fiche.prix})
on conflict (slug) do update set
  region_id = excluded.region_id, servings = excluded.servings,
  prep_min = excluded.prep_min, cook_min = excluded.cook_min, level = excluded.level,
  price = excluded.price
where public.fiche_importee(public.recipes.id) and ${pasMasquee("public.recipes.id")};

insert into public.recipe_versions (recipe_id, reason, content, sources, content_hash)
select id, 'Import de la fiche d’amorçage', ${litteral(JSON.stringify(fiche))}::jsonb,
       ${litteral(JSON.stringify(fiche.sources))}::jsonb, ${litteral(hash)}
from public.recipes where slug = ${slug} and public.fiche_importee(id)
on conflict (recipe_id, content_hash) do nothing;

update public.recipes r set current_version_id = v.id
from public.recipe_versions v
where r.slug = ${slug} and v.recipe_id = r.id and v.content_hash = ${litteral(hash)}
  and r.current_version_id is distinct from v.id and public.fiche_importee(r.id)
  and v.hidden_at is null;
`;
}

export function sqlImport(
  fiches: Fiche[],
  entrees: Entree[],
  copie: CopieWikidata,
  traductions?: ReadonlyMap<string, Textes>,
): string {
  const regions = REGIONS.map(
    (r, i) => `(${litteral(r.id)}, ${i + 1}, ${litteral(r.fr.nom)}, ${litteral(r.en.nom)})`,
  ).join(", ");
  const slugs = entrees.map((e) => litteral(e.slug)).join(", ");
  return [
    "begin;",
    "set local search_path = '';",
    `insert into public.regions (id, position, name_fr, name_en) values ${regions}`,
    "  on conflict (id) do update set position = excluded.position,",
    "    name_fr = excluded.name_fr, name_en = excluded.name_en;",
    ...fiches.map(sqlFiche),
    // Lexique : mis à jour seulement s'il a changé ; les tables dérivées sont recalculées en entier.
    "delete from public.search_entries;",
    "delete from public.recipe_ingredients;",
    "delete from public.substitutions;",
    ...entrees.map(sqlEntree),
    `delete from public.glossary_entries where slug not in (${slugs || "''"});`,
    ...entrees.map(sqlRemplacements),
    ...documents(fiches, entrees, copie, traductions)
      .filter((d) => d.genre !== "recette")
      .map(sqlDocument),
    // Fiches : statut, ingrédients dérivés et index recalculés en base depuis la version
    // courante, par les mêmes fonctions qu'après une publication dans le site.
    "select public.recalculer_statut(id) from public.recipes;",
    "select public.recalculer_derives(id) from public.recipes;",
    "commit;",
    "",
  ].join("\n");
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const contenu = (d: string) => fileURLToPath(new URL(`../../content/${d}`, import.meta.url));
  const { entrees, wikidata } = lireLexique(contenu("lexique"));
  process.stdout.write(
    sqlImport(
      lireFiches(contenu("seed")),
      entrees,
      wikidata,
      lireTraductions(contenu("traductions/en")),
    ),
  );
}
