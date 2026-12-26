import { NOM_DU_SITE, URL_DU_SITE } from "@/config/site";
import type { Photo } from "@/lib/contenu/photos";
import type { Langue } from "@/lib/contenu/regions";

/**
 * Les trois formats que Google demande pour une recette, tirés de la photo à la construction du site
 * (`/images/partage/…`). En JPEG : toutes les messageries savent l'afficher dans un aperçu de lien.
 */
export const FORMATS = {
  "16x9": [1200, 675],
  "4x3": [1200, 900],
  "1x1": [900, 900],
} as const;
export type Format = keyof typeof FORMATS;

const adressePhoto = (slug: string, format: Format) =>
  `${URL_DU_SITE}/images/partage/${slug}-${format}.jpg`;
/** La carte avec le nom du plat, pour une recette sans photo. */
const adresseCarte = (slug: string) => `${URL_DU_SITE}/images/recettes/${slug}.png`;

type Plat = { slug: string; titre: string; langue: Langue };

/** L'image d'un lien partagé : la photo du plat, sinon sa carte. */
export function imageDePartage({ slug, titre, langue }: Plat, photo?: Photo) {
  if (!photo) return { url: adresseCarte(slug), width: 1200, height: 900, alt: titre };
  const [width, height] = FORMATS["16x9"];
  return { url: adressePhoto(slug, "16x9"), width, height, alt: photo.alt[langue] };
}

/** Images des données structurées. Une photo libre y garde son auteur et sa licence. */
export function imagesDeRecette({ slug }: Plat, photo?: Photo) {
  if (!photo) return [adresseCarte(slug)];
  return (Object.keys(FORMATS) as Format[]).map((format) => {
    const [width, height] = FORMATS[format];
    const adresse = adressePhoto(slug, format);
    return {
      "@type": "ImageObject",
      url: adresse,
      contentUrl: adresse,
      width,
      height,
      creditText: photo.auteur,
      license: photo.lien_licence,
      acquireLicensePage: photo.page,
    };
  });
}

/** L'image de partage des pages sans photo. */
export const imageDuSite = (langue: Langue) => ({
  url: `${URL_DU_SITE}/images/partage/site-${langue}.png`,
  width: 1200,
  height: 630,
  alt: NOM_DU_SITE,
});
