import type { MetadataRoute } from "next";
import { NOM_DU_SITE } from "@/config/site";

/** Application installable (SPEC CA11.1). L'installation n'est proposée qu'en fin de recette (CA11.2). */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: NOM_DU_SITE,
    short_name: NOM_DU_SITE,
    description: "Les recettes du monde, sourcées et adaptées à votre table.",
    // L'identité ne change pas : une application déjà installée reste la même.
    id: "/fr",
    // Sans langue : le site ouvre la dernière choisie.
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#efede8",
    theme_color: "#efede8",
    lang: "fr",
    icons: [
      { src: "/icones/icone-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icones/icone-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icones/icone-masquable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
