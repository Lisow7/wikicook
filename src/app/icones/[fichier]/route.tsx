import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { IconeAssiette } from "@/lib/marque/icone";

/**
 * Icônes de l'application installable (SPEC CA11.1), générées à la construction.
 * Dessin : src/lib/marque/icone.tsx (planche logo, proposition 3).
 */
export const dynamic = "force-static";
export const dynamicParams = false;

/** Nom → [taille, diamètre du disque] ; la version « masquable » reste dans la zone sûre (80 %). */
const ICONES: Record<string, readonly [number, number]> = {
  "icone-192.png": [192, 0.8],
  "icone-512.png": [512, 0.8],
  "icone-masquable-512.png": [512, 0.66],
  "icone-apple-180.png": [180, 0.8],
};

export function generateStaticParams() {
  return Object.keys(ICONES).map((fichier) => ({ fichier }));
}

export async function GET(_requete: Request, { params }: { params: Promise<{ fichier: string }> }) {
  const { fichier } = await params;
  const icone = ICONES[fichier];
  if (!icone) notFound();
  const [taille, disque] = icone;
  return new ImageResponse(<IconeAssiette taille={taille} disque={disque} />, {
    width: taille,
    height: taille,
  });
}
