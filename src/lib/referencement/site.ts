import { NOM_DU_SITE, URL_DU_SITE } from "@/config/site";

/** L'éditeur du site, cité par toutes les fiches. */
export const EDITEUR = {
  "@type": "Organization",
  "@id": `${URL_DU_SITE}/#editeur`,
  name: NOM_DU_SITE,
  url: `${URL_DU_SITE}/`,
  logo: `${URL_DU_SITE}/icones/icone-512.png`,
} as const;

/**
 * Accueil : le nom que Google affiche au-dessus de l'adresse, et l'éditeur avec son logo. L'adresse
 * est la racine du domaine, pas `/fr` : Google ne donne qu'un nom par domaine.
 */
export function siteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${URL_DU_SITE}/#site`,
        name: NOM_DU_SITE,
        alternateName: ["Wiki Cook", new URL(URL_DU_SITE).host],
        url: `${URL_DU_SITE}/`,
        inLanguage: ["fr", "en"],
        publisher: { "@id": EDITEUR["@id"] },
      },
      { ...EDITEUR, sameAs: ["https://github.com/Lisow7/wikicook"] },
    ],
  };
}
