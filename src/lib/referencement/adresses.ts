import type { Metadata, MetadataRoute } from "next";
import { URL_DU_SITE } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

/**
 * Adresses absolues et liens entre langues (hreflang) d'une page.
 *
 * L'en-tête HTTP « Link » de next-intl est coupé (`alternateLinks: false`) : il ne connaît pas les
 * adresses traduites des régions (en → /en/recipes/<slug français>/… = 404). Chaque page annonce
 * donc elle-même ses langues ici, avec les vrais slugs.
 */
type Href = Parameters<typeof getPathname>[0]["href"];
/** Langue et pays d'un aperçu de partage (Open Graph). */
export const LOCALE_PARTAGE: Record<Locale, string> = { fr: "fr_FR", en: "en_GB" };

/** Le lien d'une page, ou sa fabrique quand un paramètre change de langue (slug de région). */
export type HrefPage = Href | ((langue: Locale) => Href);

const hrefPour = (href: HrefPage, langue: Locale): Href =>
  typeof href === "function" ? href(langue) : href;

/** Adresse publique absolue d'une page dans une langue. */
export function adresseAbsolue(href: HrefPage, langue: Locale): string {
  const chemin = getPathname({ locale: langue, href: hrefPour(href, langue) });
  return `${URL_DU_SITE}${chemin === "/" ? "" : chemin}`;
}

/** Toutes les langues de la page, plus `x-default` (le français, langue par défaut). */
export function languesDe(href: HrefPage): Record<string, string> {
  const langues: Record<string, string> = Object.fromEntries(
    routing.locales.map((l) => [l, adresseAbsolue(href, l)]),
  );
  langues["x-default"] = adresseAbsolue(href, routing.defaultLocale);
  return langues;
}

/** Page traduite (interface et texte) : chaque langue est sa propre adresse de référence. */
export function alternatesTraduites(href: HrefPage, langue: Locale): Metadata["alternates"] {
  return { canonical: adresseAbsolue(href, langue), languages: languesDe(href) };
}

/**
 * Contenu écrit dans une seule langue (fiche, mot du lexique, page fixe pas encore traduite) :
 * toutes les adresses renvoient vers l'originale, pour ne pas montrer deux fois le même texte.
 */
export function alternatesOriginale(href: HrefPage, originale: Locale): Metadata["alternates"] {
  const adresse = adresseAbsolue(href, originale);
  return { canonical: adresse, languages: { [originale]: adresse } };
}

/** Vraie date de modification et images, quand on les connaît. */
type PlusDeLigne = Pick<MetadataRoute.Sitemap[number], "lastModified" | "images">;

/** Ligne du sitemap d'une page traduite : une ligne par langue, chacune avec ses sœurs. */
export function lignesTraduites(href: HrefPage, plus: PlusDeLigne = {}): MetadataRoute.Sitemap {
  const languages = languesDe(href);
  return routing.locales.map((l) => ({
    ...plus,
    url: adresseAbsolue(href, l),
    alternates: { languages },
  }));
}

/** Ligne du sitemap d'un contenu dans une seule langue : seulement l'originale. */
export function ligneOriginale(
  href: HrefPage,
  originale: Locale,
  plus: PlusDeLigne = {},
): MetadataRoute.Sitemap[number] {
  return { ...plus, url: adresseAbsolue(href, originale) };
}
