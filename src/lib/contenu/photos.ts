/**
 * Photos libres des plats : `content/photos.yaml`, une entrée par recette, avec l'auteur et la
 * licence que l'on doit citer. Les images sont dans `public/photos/`, préparées par `npm run photos`.
 * Une recette sans photo garde son dessin.
 */
import { z } from "zod";
import { parse } from "yaml";

/** Les licences qui permettent de reprendre, recadrer et publier la photo. */
export const LICENCES_PHOTO =
  /^(CC0|Domaine public|CC BY(-SA)? (1\.0|2\.0|2\.5|3\.0|4\.0)( [a-z]{2})?)$/;

const texte = z.string().trim().min(1).max(200);
const adresse = (hote: RegExp) =>
  z.url({ protocol: /^https$/, hostname: hote }).max(500, "adresse trop longue");

export const schemaPhoto = z.strictObject({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  auteur: texte,
  /** Le titre donné par l'auteur : la licence demande de le citer. */
  titre: texte,
  licence: z.string().regex(LICENCES_PHOTO, "licence inconnue ou pas libre"),
  lien_licence: adresse(/^creativecommons\.org$/),
  page: adresse(/^commons\.wikimedia\.org$/),
  /** Ce que l'on voit, pour qui ne voit pas l'image. */
  alt: z.strictObject({ fr: texte, en: texte }),
  /** Le point à garder au centre en recadrant, en pourcentage. */
  centre: z.tuple([z.number().min(0).max(100), z.number().min(0).max(100)]).default([50, 50]),
  /** 1 : le cadre le plus large possible. Plus : cadre serré, pour laisser dehors ce qui entoure le plat. */
  zoom: z.number().min(1).max(2).default(1),
  /** Ce que la photo montre et que la recette n'a pas (une herbe posée dessus) : la page le dit. */
  en_plus: z.strictObject({ fr: texte, en: texte }).optional(),
});
export type Photo = z.infer<typeof schemaPhoto>;

export function lirePhotos(brut: string): Photo[] {
  const liste = z
    .array(schemaPhoto)
    .safeParse(parse(brut, { schema: "core", uniqueKeys: true, maxAliasCount: 0 }) ?? []);
  if (!liste.success) {
    throw new Error(
      liste.error.issues.map((i) => `photos.yaml › ${i.path.join(".")} : ${i.message}`).join("\n"),
    );
  }
  const vues = new Set<string>();
  for (const { slug } of liste.data) {
    if (vues.has(slug)) throw new Error(`photos.yaml › ${slug} : deux photos pour une recette`);
    vues.add(slug);
  }
  return liste.data;
}

/**
 * Les images d'une photo, au format 4:3, avec leur poids maximal en Ko : au-delà, la page de la
 * recette s'ouvre trop lentement sur un téléphone. AVIF pour presque tout le monde, WebP pour Google
 * et les navigateurs plus anciens.
 */
export const IMAGES_PHOTO = {
  petite: { suite: "-petite.avif", largeur: 800, poids: 60 },
  grande: { suite: ".avif", largeur: 1280, poids: 150 },
  secours: { suite: ".webp", largeur: 1280, poids: 260 },
} as const;
export type ImagePhoto = keyof typeof IMAGES_PHOTO;
export const adresseDePhoto = (slug: string, image: ImagePhoto) =>
  `/photos/${slug}${IMAGES_PHOTO[image].suite}`;
