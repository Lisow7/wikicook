import { join } from "node:path";
import { expect, it } from "vitest";
import { lireFiches } from "./lire";
import { normaliser } from "../domain/normaliser";
import type { Entree } from "./lexique";
import { lireLexique } from "./lireLexique";

/**
 * Un remplacement ne doit jamais apporter un allergène en silence : quelqu'un qui évite le lait et
 * remplace le poulet par du paneer doit le lire sur place. Les mots cherchés sont ceux du lexique,
 * plus les produits courants qu'il ne décrit pas.
 */
type Allergene = NonNullable<Entree["allergenes"]>["contient"][number];

const { entrees } = lireLexique(join(process.cwd(), "content", "lexique"));
const fiches = lireFiches(join(process.cwd(), "content", "seed"));

const COURANTS: [string, Allergene[]][] = [
  [
    "avoine|ble|orge|seigle|crackers|brick|chapelure|pain|pate brisee|pate maison|pates|spaghettis|biere",
    ["gluten"],
  ],
  ["sauce soja", ["soja", "gluten"]],
  ["soja|tofu", ["soja"]],
  ["beurre|fromage|yaourt|ricotta|feta|halloumi|fontina|raclette|munster|comte", ["lait"]],
  ["amandes?|noisettes?|noix|cajou", ["fruits-a-coque"]],
  ["cacahuetes?", ["arachides"]],
  ["tahini|sesame", ["sesame"]],
  ["oeufs?|mayonnaise", ["oeufs"]],
  ["crevettes?", ["crustaces"]],
  ["anchois|sauce poisson", ["poissons"]],
  ["vin", ["sulfites"]],
];
/** Ce que le texte doit dire. « Tofu » ou « fromage » écrit en toutes lettres suffit déjà. */
const DIT: Partial<Record<Allergene, RegExp>> = {
  gluten: /\b(gluten|ble|orge)\b/,
  soja: /\b(soja|tofu)\b/,
  lait: /\b(lait|lactose|fromages?|beurre|yaourt|creme|parmesan|gruyere|mozzarella|cheddar)\b/,
  oeufs: /\b(oeufs?|jaunes?)\b/,
  sesame: /\b(sesame|tahini)\b/,
  arachides: /\b(arachides?|cacahuetes?)\b/,
  "fruits-a-coque": /\b(fruits a coque|noix|amandes?|noisettes?)\b/,
  poissons: /\b(poissons?|anchois|thon)\b/,
  crustaces: /\b(crustaces?|crevettes?)\b/,
  mollusques: /\b(mollusques?|moules?|coques|palourdes)\b/,
  moutarde: /\bmoutarde\b/,
  celeri: /\bceleri\b/,
  sulfites: /\b(sulfites?|vin)\b/,
};
const MOTS = [
  ...COURANTS,
  ...entrees.flatMap((e): [string, Allergene[]][] =>
    e.allergenes?.contient.length ? [[normaliser(e.nom), e.allergenes.contient]] : [],
  ),
].map(([mots, a]) => [new RegExp(`\\b(${mots})\\b`), a] as const);

function allergenes(texte: string): Set<Allergene> {
  // « Lait de coco », « noix de coco », « beurre de cacao » : pas les allergènes de leur nom.
  const t = normaliser(texte).replace(/\b(lait|noix|creme) de coco\b|\bnoix de muscade\b/g, "");
  return new Set(MOTS.flatMap(([mots, a]) => (mots.test(t) ? a : [])));
}

const tus = (avant: Set<Allergene>, vers: string, dit: string) =>
  [...allergenes(vers)].filter((a) => !avant.has(a) && !DIT[a]?.test(normaliser(dit)));

it("un remplacement de recette annonce l'allergène qu'il apporte", () => {
  const oublis = fiches.flatMap((f) =>
    f.remplacer.flatMap((r) =>
      tus(allergenes(r.de), r.vers, `${r.vers}. ${r.effet}`).map(
        (a) => `${f.slug} : ${r.de} → ${r.vers} (${a})`,
      ),
    ),
  );
  expect(oublis).toEqual([]);
});

it("un remplacement du lexique relie ou annonce chaque allergène", () => {
  const parSlug = new Map(entrees.map((e) => [e.slug, e]));
  const oublis = entrees.flatMap((e) =>
    e.remplacer.flatMap((r) => {
      const relies = r.par.flatMap((s) => parSlug.get(s)?.allergenes?.contient ?? []);
      // Relié à moitié, il passerait pour sûr dans « sans gluten ».
      const avant = new Set(r.par.length ? relies : [...(e.allergenes?.contient ?? []), ...relies]);
      return tus(avant, r.texte, r.par.length ? "" : `${r.texte}. ${r.effet}`).map(
        (a) => `${e.slug} → ${r.texte} (${a})`,
      );
    }),
  );
  expect(oublis).toEqual([]);
});
