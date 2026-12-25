/**
 * Prépare les photos des plats : `npm run photos -- <dossier>`.
 * Pour chaque recette de `content/photos.yaml`, prend `<dossier>/<slug>.jpg` (ou .png, .webp), la
 * recadre en 4:3 autour de son `centre` et écrit deux tailles dans `public/photos/`. Les données
 * cachées de l'image (lieu, appareil) sont retirées. Une photo absente du dossier n'est pas touchée.
 */
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
// Installé avec Next.js, qui s'en sert pour ses propres images.
import sharp from "sharp";
import { adresseDePhoto, lirePhotos, TAILLES_PHOTO } from "../../src/lib/contenu/photos.ts";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));
const dossier = process.argv[2];
if (!dossier) {
  console.error("Usage : npm run photos -- <dossier des photos d'origine>");
  process.exit(1);
}
mkdirSync(join(RACINE, "public/photos"), { recursive: true });

for (const { slug, centre } of lirePhotos(
  readFileSync(join(RACINE, "content/photos.yaml"), "utf8"),
)) {
  const origine = ["jpg", "jpeg", "png", "webp"]
    .map((ext) => join(dossier, `${slug}.${ext}`))
    .find((f) => existsSync(f));
  if (!origine) continue;
  // Tournée comme l'appareil l'a prise, avant de mesurer.
  const { data, info } = await sharp(origine).rotate().toBuffer({ resolveWithObject: true });
  const largeur = Math.min(info.width, Math.floor((info.height * 4) / 3));
  const hauteur = Math.min(info.height, Math.floor((largeur * 3) / 4));
  const debut = (total: number, cadre: number, centrePourcent: number) =>
    Math.round(Math.min(Math.max((total * centrePourcent) / 100 - cadre / 2, 0), total - cadre));
  const cadree = await sharp(data)
    .extract({
      left: debut(info.width, largeur, centre[0]),
      top: debut(info.height, hauteur, centre[1]),
      width: largeur,
      height: hauteur,
    })
    .toBuffer();
  for (const taille of ["grande", "petite"] as const) {
    const fichier = join(RACINE, "public", adresseDePhoto(slug, taille));
    const l = TAILLES_PHOTO[taille];
    await sharp(cadree)
      .resize(l, (l * 3) / 4)
      .webp({ quality: 74, effort: 6 })
      .toFile(fichier);
    console.warn(
      `${slug} (${taille}) : ${Math.round(statSync(fichier).size / 1024)} Ko` +
        (largeur < l ? `, agrandie depuis ${largeur} px` : ""),
    );
  }
}
