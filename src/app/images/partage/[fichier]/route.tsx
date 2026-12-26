import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getTranslations } from "next-intl/server";
import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import sharp from "sharp";
import { NOM_DU_SITE } from "@/config/site";
import { routing } from "@/i18n/routing";
import { adresseDePhoto } from "@/lib/contenu/photos";
import { photoDe } from "@/lib/data/photos";
import { fichesOriginales } from "@/lib/data/recettes";
import { ICONE_ENCRE, ICONE_FOND, ICONE_SAFRAN, IconeAssiette } from "@/lib/marque/icone";
import { FORMATS, type Format } from "@/lib/referencement/images";

/**
 * Images pour les moteurs et les aperçus de liens : la photo de chaque plat dans les trois formats
 * de Google, et une carte du site par langue. Fabriquées à la construction, servies comme des
 * fichiers.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

const formats = Object.keys(FORMATS) as Format[];
const nomDe = (slug: string, format: Format) => `${slug}-${format}.jpg`;

export async function generateStaticParams() {
  const photos = (await fichesOriginales()).filter((f) => photoDe(f.slug));
  return [
    ...routing.locales.map((l) => ({ fichier: `site-${l}.png` })),
    ...photos.flatMap((f) => formats.map((x) => ({ fichier: nomDe(f.slug, x) }))),
  ];
}

export async function GET(_requete: Request, { params }: { params: Promise<{ fichier: string }> }) {
  const { fichier } = await params;
  const langue = routing.locales.find((l) => fichier === `site-${l}.png`);
  if (langue) return carteDuSite(langue);

  const format = formats.find((x) => fichier.endsWith(`-${x}.jpg`));
  const fiche = format && (await fichesOriginales()).find((f) => nomDe(f.slug, format) === fichier);
  if (!format || !fiche || !photoDe(fiche.slug)) notFound();
  const [largeur, hauteur] = FORMATS[format];
  const photo = await readFile(
    join(process.cwd(), "public", adresseDePhoto(fiche.slug, "secours")),
  );
  const image = await sharp(photo)
    .resize(largeur, hauteur, { fit: "cover" })
    .jpeg({ quality: 78, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/jpeg" } });
}

async function carteDuSite(langue: (typeof routing.locales)[number]) {
  const t = await getTranslations({ locale: langue, namespace: "Moteurs" });
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        gap: 56,
        padding: "0 80px",
        background: ICONE_FOND,
        color: ICONE_ENCRE,
      }}
    >
      <IconeAssiette taille={300} disque={1} />
      <div style={{ display: "flex", flexDirection: "column", gap: 20, width: 680 }}>
        <div style={{ display: "flex", fontSize: 120, fontWeight: 700, lineHeight: 1 }}>
          {NOM_DU_SITE}
          <span style={{ color: ICONE_SAFRAN, marginLeft: -14 }}>.</span>
        </div>
        <div style={{ fontSize: 44, lineHeight: 1.3 }}>{t("partage")}</div>
      </div>
    </div>,
    { width: 1200, height: 630 },
  );
}
