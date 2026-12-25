/**
 * Prépare les photos des plats : `npm run photos -- <dossier>`.
 * Pour chaque recette de `content/photos.yaml`, prend `<dossier>/<slug>.jpg` (ou .png, .webp), la
 * recadre en 4:3 autour de son `centre` (plus serré avec `zoom`) et écrit ses images dans
 * `public/photos/`. Les données cachées de l'image (lieu, appareil) sont retirées. Une photo absente
 * du dossier n'est pas touchée.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
// Installé avec Next.js, qui s'en sert pour ses propres images.
import sharp from "sharp";
import {
  adresseDePhoto,
  IMAGES_PHOTO,
  lirePhotos,
  type ImagePhoto,
} from "../../src/lib/contenu/photos.ts";

const RACINE = fileURLToPath(new URL("../../", import.meta.url));
const dossier = process.argv[2];
if (!dossier) {
  console.error("Usage : npm run photos -- <dossier des photos d'origine>");
  process.exit(1);
}
mkdirSync(join(RACINE, "public/photos"), { recursive: true });

for (const { slug, centre, zoom } of lirePhotos(
  readFileSync(join(RACINE, "content/photos.yaml"), "utf8"),
)) {
  const origine = ["jpg", "jpeg", "png", "webp"]
    .map((ext) => join(dossier, `${slug}.${ext}`))
    .find((f) => existsSync(f));
  if (!origine) continue;
  // Tournée comme l'appareil l'a prise, avant de mesurer.
  const { data, info } = await sharp(origine).rotate().toBuffer({ resolveWithObject: true });
  const largeur = Math.floor(Math.min(info.width, (info.height * 4) / 3) / zoom);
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
  for (const [image, { largeur: l, poids }] of Object.entries(IMAGES_PHOTO)) {
    const fichier = join(RACINE, "public", adresseDePhoto(slug, image as ImagePhoto));
    const taille = sharp(cadree).resize(l, (l * 3) / 4);
    // Une image pleine de détails est un peu plus compressée, pour rester sous la limite de poids.
    let quality = image === "secours" ? 74 : 50;
    let octets: Buffer;
    do {
      octets = await (
        image === "secours"
          ? taille.clone().webp({ quality, effort: 6 })
          : taille.clone().avif({ quality, effort: 4 })
      ).toBuffer();
      quality -= 4;
    } while (octets.length > poids * 1024 && quality > 30);
    writeFileSync(fichier, octets);
    console.warn(
      `${slug} (${image}) : ${Math.round(octets.length / 1024)} Ko` +
        (largeur < l ? `, agrandie depuis ${largeur} px` : ""),
    );
  }
}
