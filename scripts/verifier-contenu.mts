/**
 * Vérifie les fiches d'amorçage et le lexique (SPEC § 10.2, « Contenu ») :
 * format et cohérence (schéma Zod), typographie française de chaque texte, et chaque ingrédient
 * de fiche relié à un mot du lexique, chaque photo avec sa recette, son crédit et ses deux images,
 * chaque souci avec sa casserole et une recette au moins. Lancé en CI : `npm run check:contenu`.
 */
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { ingredientsSansEntree } from "../src/lib/contenu/indexRecherche.ts";
import { lireFiches } from "../src/lib/contenu/lire.ts";
import type { Entree } from "../src/lib/contenu/lexique.ts";
import { lireLexique } from "../src/lib/contenu/lireLexique.ts";
import {
  adresseDePhoto,
  IMAGES_PHOTO,
  lirePhotos,
  type ImagePhoto,
  type Photo,
} from "../src/lib/contenu/photos.ts";
import type { Fiche } from "../src/lib/contenu/schema.ts";
import { estDuSouci, lireSoucis, type Souci } from "../src/lib/contenu/soucis.ts";
import { fautes } from "./verifier-typo.mts";

type Arbre = { [cle: string]: string | Arbre };

/** Transforme une fiche en arbre de textes (les nombres et booléens ne sont pas du texte à relire). */
export function textes(valeur: unknown): Arbre {
  const arbre: Arbre = {};
  const entrees = Array.isArray(valeur) ? valeur.entries() : Object.entries(valeur ?? {});
  for (const [cle, v] of entrees) {
    if (typeof v === "string") arbre[String(cle)] = v;
    else if (typeof v === "object" && v !== null) arbre[String(cle)] = textes(v);
  }
  return arbre;
}

/** Un nombre et son unité ne se séparent pas : « 8 min » s'écrit avec une espace insécable. */
export function unitesSeparees(arbre: Arbre, prefixe = ""): string[] {
  return Object.entries(arbre).flatMap(([cle, v]) => {
    const chemin = `${prefixe}${cle}`;
    if (typeof v !== "string") return unitesSeparees(v, `${chemin}.`);
    return / \d+ (min|h|g|kg|ml|cl|l|cm|°C)(?!\p{L})/u.test(` ${v}`)
      ? [`${chemin} : espace insécable attendue entre le nombre et l’unité`]
      : [];
  });
}

const MESURE =
  /\d[\d\s.,½¼¾]*(?:kg|g|ml|cl|l|c\.\sà\s(?:soupe|café)|cuillères?|pincées?|verres?)(?!\p{L})/u;

/**
 * Une mesure écrite en toutes lettres dans une étape ne change pas avec le nombre de portions :
 * elle doit être un ingrédient (« {eau} ») ou se dire « par personne ».
 */
export function mesuresFixes(temps: Fiche["temps"]): string[] {
  return temps.flatMap((t, i) =>
    t.etapes.flatMap(({ texte, note = "" }, j) =>
      [texte, note]
        .filter((s) => MESURE.test(s ?? "") && !/par\spersonne/.test(s ?? ""))
        .map(
          (s) =>
            `temps.${i}.etapes.${j} : mesure qui ne suit pas les portions (« ${MESURE.exec(s)?.[0]} »)`,
        ),
    ),
  );
}

export function verifierFiche(fiche: Fiche): string[] {
  // Les adresses et identifiants ne sont pas du texte affiché.
  const { sources, ...reste } = fiche;
  const arbre = textes({
    ...reste,
    sources: sources.map(({ titre, auteur }) => ({ titre, auteur })),
  });
  return [...fautes(arbre), ...unitesSeparees(arbre), ...mesuresFixes(fiche.temps)].map(
    (f) => `${fiche.region}/${fiche.slug} › ${f}`,
  );
}

export function verifierEntree(entree: Entree): string[] {
  const { sources, ...reste } = entree;
  const arbre = textes({ ...reste, sources: sources.map(({ titre }) => ({ titre })) });
  return [...fautes(arbre), ...unitesSeparees(arbre)].map(
    (f) => `lexique/${entree.categorie}/${entree.slug} › ${f}`,
  );
}

/** `publics` : le dossier des images du site. */
export function verifierPhotos(photos: Photo[], recettes: string[], publics: string): string[] {
  const attendues = new Set<string>();
  const fautesPhotos = photos.flatMap(({ slug, alt, en_plus }) => {
    const textes = { alt: alt.fr, en_plus: en_plus?.fr ?? "" };
    const liste = [...fautes(textes), ...unitesSeparees(textes)];
    if (!recettes.includes(slug)) liste.push("aucune recette à cette adresse");
    for (const [image, { poids }] of Object.entries(IMAGES_PHOTO)) {
      const adresse = adresseDePhoto(slug, image as ImagePhoto);
      const fichier = join(publics, adresse);
      attendues.add(adresse);
      if (!existsSync(fichier)) liste.push(`${adresse} manque : npm run photos`);
      else if (statSync(fichier).size > poids * 1024) liste.push(`${adresse} dépasse ${poids} Ko`);
    }
    return liste.map((f) => `photos › ${slug} › ${f}`);
  });
  const dossier = join(publics, "photos");
  // Une image sans entrée serait en ligne sans son auteur ni sa licence.
  const orphelines = (existsSync(dossier) ? readdirSync(dossier) : [])
    .filter((f) => !attendues.has(`/photos/${f}`))
    .map((f) => `photos › /photos/${f} n’a pas de crédit dans photos.yaml`);
  return [...fautesPhotos, ...orphelines];
}

/** `publics` : le dossier des images du site. */
export function verifierSoucis(soucis: Souci[], fiches: Fiche[], publics: string): string[] {
  const problemes = fiches.flatMap((f) => f.si_ca_rate.map((x) => x.probleme));
  return soucis.flatMap((souci) => {
    const { nom, titre, maintenant, sinon, ensuite, a_savoir } = souci;
    const arbre = textes(
      Object.fromEntries(
        Object.entries({ nom, titre, maintenant, sinon, ensuite, a_savoir }).map(([cle, v]) => [
          cle,
          v?.fr,
        ]),
      ),
    );
    const liste = [...fautes(arbre), ...unitesSeparees(arbre)];
    if (!existsSync(join(publics, "dessins", "soucis", `${souci.id}.svg`)))
      liste.push("sa casserole manque : npm run dessins");
    if (!problemes.some((p) => estDuSouci(souci, p)))
      liste.push("aucun « Si ça rate » de recette ne s’y range");
    return liste.map((f) => `soucis/${souci.id} › ${f}`);
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const dossier = fileURLToPath(new URL("../content/seed", import.meta.url));
  let fiches: Fiche[];
  let entrees: Entree[];
  let photos: Photo[];
  let soucis: Souci[];
  try {
    fiches = lireFiches(dossier);
    entrees = lireLexique(fileURLToPath(new URL("../content/lexique", import.meta.url))).entrees;
    photos = lirePhotos(
      readFileSync(fileURLToPath(new URL("../content/photos.yaml", import.meta.url)), "utf8"),
    );
    soucis = lireSoucis(
      readFileSync(fileURLToPath(new URL("../content/soucis.yaml", import.meta.url)), "utf8"),
    );
  } catch (e) {
    console.error((e as Error).message);
    process.exit(1);
  }
  const liste = [
    ...fiches.flatMap(verifierFiche),
    ...entrees.flatMap(verifierEntree),
    ...ingredientsSansEntree(fiches, entrees).map((m) => `lexique › ${m}`),
    ...verifierPhotos(
      photos,
      fiches.map((f) => f.slug),
      fileURLToPath(new URL("../public", import.meta.url)),
    ),
    ...verifierSoucis(soucis, fiches, fileURLToPath(new URL("../public", import.meta.url))),
  ];
  if (liste.length) {
    console.error(liste.join("\n"));
    process.exit(1);
  }
  console.warn(
    `Contenu : ${fiches.length} fiche(s), ${entrees.length} mot(s), ${photos.length} photo(s) et ${soucis.length} souci(s) valides.`,
  );
}
