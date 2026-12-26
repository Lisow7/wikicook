import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { CATEGORIES } from "@/lib/contenu/lexique";
import { pageFixe } from "@/lib/contenu/lirePagesFixes";
import { PAGES_FIXES } from "@/lib/contenu/pagesFixes";
import { regionParId, REGIONS, type Langue } from "@/lib/contenu/regions";
import { leLexique } from "@/lib/data/lexique";
import { photoDe } from "@/lib/data/photos";
import { toutesLesFiches } from "@/lib/data/recettes";
import { lesSoucis } from "@/lib/data/soucis";
import { ligneOriginale, lignesTraduites, type HrefPage } from "@/lib/referencement/adresses";
import { imageDePartage } from "@/lib/referencement/images";

/** Fiche ou mot, lu dans sa version anglaise : encore en français, il n'a que son adresse. */
const lignesDe = (href: HrefPage, langue: Langue, plus?: Parameters<typeof lignesTraduites>[1]) =>
  langue === "en" ? lignesTraduites(href, plus) : [ligneOriginale(href, langue, plus)];

/**
 * Plan du site pour les moteurs : seulement les pages publiques et indexables.
 * Pages traduites : une ligne par langue avec leurs sœurs (hreflang). Contenus écrits dans une
 * seule langue (fiches, mots du lexique, pages fixes pas encore traduites) : leur seule adresse.
 * Les pages privées (compte, carnet, réglages, relecture, modifier…) n'y sont jamais.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const anglaises = await toutesLesFiches("en");
  return [
    ...lignesTraduites("/"),
    ...lignesTraduites("/avec-ce-que-j-ai"),
    ...lignesTraduites("/recettes"),
    ...lignesTraduites("/surprends-moi"),
    ...REGIONS.flatMap((r) =>
      lignesTraduites((l) => ({ pathname: "/recettes/[region]", params: { region: r[l].slug } })),
    ),
    ...anglaises.flatMap((f) => {
      const region = regionParId(f.region);
      if (!region) return [];
      const photo = photoDe(f.slug);
      return lignesDe(
        (l) => ({
          pathname: "/recettes/[region]/[slug]",
          params: { region: region[l].slug, slug: f.slug },
        }),
        f.langue,
        {
          ...(f.majLe && { lastModified: f.majLe }),
          ...(photo && { images: [imageDePartage(f, photo).url] }),
        },
      );
    }),
    ...lignesTraduites("/sauver"),
    ...lesSoucis().flatMap(({ adresse }) =>
      lignesTraduites((l) => ({ pathname: "/sauver/[souci]", params: { souci: adresse[l] } })),
    ),
    ...lignesTraduites("/lexique"),
    ...CATEGORIES.flatMap((c) =>
      lignesTraduites({ pathname: "/lexique/[slug]", params: { slug: c } }),
    ),
    ...leLexique("en").entrees.flatMap((e) =>
      lignesDe({ pathname: "/lexique/[slug]", params: { slug: e.slug } }, e.langue),
    ),
    ...lignesTraduites("/aide"),
    ...PAGES_FIXES.flatMap((id) => {
      const plus = { lastModified: pageFixe(id, "fr").entete.maj };
      return routing.locales.every((l) => pageFixe(id, l).traduite)
        ? lignesTraduites(`/${id}`, plus)
        : [ligneOriginale(`/${id}`, "fr", plus)];
    }),
  ];
}
