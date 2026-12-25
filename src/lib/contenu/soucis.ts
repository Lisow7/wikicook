/**
 * « Sauver mon plat » : `content/soucis.yaml`, douze soucis de cuisine (« trop salé », « ça a
 * attaché ») avec quoi faire tout de suite, si ça ne suffit pas, et la prochaine fois. Chacun a sa
 * page. Les conseils des recettes (« Si ça rate ») s'y rangent d'après les mots de leur problème.
 */
import { z } from "zod";
import { parse } from "yaml";
import { normaliser } from "../domain/normaliser.ts";
import type { Langue } from "./regions.ts";

const texte = z.string().trim().min(1).max(240);
const bilingue = z.strictObject({ fr: texte, en: texte });
const adresse = z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
/** Écrits comme `normaliser()` les rend : minuscules, sans accents ni apostrophes. */
const mots = z.array(z.string().regex(/^[a-z0-9]+( [a-z0-9]+)*$/)).min(1);

export const schemaSouci = z.strictObject({
  /** Le nom de son dessin : `public/soucis/<id>.svg`. */
  id: adresse,
  adresse: z.strictObject({ fr: adresse, en: adresse }),
  nom: bilingue,
  /** Le titre de la page pour les moteurs de recherche : la question qu'on leur pose. */
  titre: bilingue,
  maintenant: bilingue,
  sinon: bilingue,
  ensuite: bilingue,
  a_savoir: z.strictObject({ fr: texte.max(320), en: texte.max(320) }).optional(),
  /** Les mots français qui rangent ici un problème de recette. */
  recettes: mots,
  /** Les mots, dans les deux langues, qui mènent ici depuis la recherche. */
  recherche: mots,
  sources: z
    .array(z.strictObject({ titre: texte, url: z.url({ protocol: /^https$/ }).max(500) }))
    .min(1),
});
export type Souci = z.infer<typeof schemaSouci>;

export function lireSoucis(brut: string): Souci[] {
  const liste = z
    .array(schemaSouci)
    .safeParse(parse(brut, { schema: "core", uniqueKeys: true, maxAliasCount: 0 }) ?? []);
  if (!liste.success) {
    throw new Error(
      liste.error.issues.map((i) => `soucis.yaml › ${i.path.join(".")} : ${i.message}`).join("\n"),
    );
  }
  const vues = new Set<string>();
  for (const { id, adresse } of liste.data) {
    for (const cle of [id, `fr/${adresse.fr}`, `en/${adresse.en}`]) {
      if (vues.has(cle)) throw new Error(`soucis.yaml › ${id} : « ${cle} » sert déjà`);
      vues.add(cle);
    }
  }
  return liste.data;
}

/** Mots entiers seulement : « détache » n'est pas « attache ». */
const contient = (phrase: string, cherches: readonly string[]) => {
  const p = ` ${normaliser(phrase)} `;
  return cherches.some((m) => p.includes(` ${m} `));
};

/** Un problème de recette, lu en français, entre-t-il dans ce souci ? */
export const estDuSouci = (souci: Souci, probleme: string) => contient(probleme, souci.recettes);

/** Le souci que décrit une recherche (« sauce trop liquide »), s'il y en a un. */
export const souciCherche = (soucis: readonly Souci[], q: string) =>
  soucis.find((s) => contient(q, s.recherche));

export const souciParAdresse = (soucis: readonly Souci[], langue: Langue, slug: string) =>
  soucis.find((s) => s.adresse[langue] === slug);
