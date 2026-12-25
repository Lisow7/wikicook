import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cache } from "react";
import { lirePhotos, type Photo } from "@/lib/contenu/photos";

const photos = cache(
  () =>
    new Map(
      lirePhotos(readFileSync(join(process.cwd(), "content", "photos.yaml"), "utf8")).map((p) => [
        p.slug,
        p,
      ]),
    ),
);

/** La vraie photo du plat, s'il en a une. Sinon la page montre son dessin. */
export const photoDe = (slug: string): Photo | undefined => photos().get(slug);
