import { ImageResponse } from "next/og";
import { notFound } from "next/navigation";
import { NOM_DU_SITE } from "@/config/site";
import { fichesOriginales } from "@/lib/data/recettes";

/**
 * Image d'une fiche pour le partage et les données structurées (`image` est exigé par Google),
 * tant qu'il n'y a pas de photo libre : la même carte typographique que sur la page.
 * Générée à la construction, servie comme un fichier statique.
 */
export const dynamic = "force-static";
export const dynamicParams = false;

// Couleurs de src/styles/tokens.css (une image ne lit pas les variables CSS).
const FOND = "#efede8";
const ENCRE = "#121417";
const GALET = "#4a4d52";
const SAFRAN = "#e9a21b";
const REGIONS: Record<string, string> = {
  europe: "#9b4251",
  mediterranee: "#994920",
  "moyen-orient": "#626a00",
  afrique: "#00774b",
  "asie-du-sud": "#007583",
  "asie-de-l-est": "#2266a4",
  "asie-du-sud-est": "#6953a0",
  ameriques: "#8f4478",
};

export async function generateStaticParams() {
  return (await fichesOriginales()).map((f) => ({ fichier: `${f.slug}.png` }));
}

export async function GET(_requete: Request, { params }: { params: Promise<{ fichier: string }> }) {
  const { fichier } = await params;
  const fiche = (await fichesOriginales()).find((f) => `${f.slug}.png` === fichier);
  if (!fiche) notFound();
  const couleur = REGIONS[fiche.region] ?? ENCRE;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: FOND,
        color: ENCRE,
        borderTop: `24px solid ${couleur}`,
      }}
    >
      <div style={{ display: "flex", fontSize: 34, color: couleur }}>
        {fiche.origine.join(" · ")}
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 150, fontWeight: 700, lineHeight: 1 }}>{fiche.titre}</div>
        <div style={{ fontSize: 40, color: GALET, lineHeight: 1.3 }}>{fiche.accroche}</div>
      </div>
      <div style={{ display: "flex", fontSize: 40, fontWeight: 700 }}>
        {NOM_DU_SITE}
        <span style={{ color: SAFRAN }}>.</span>
      </div>
    </div>,
    { width: 1200, height: 900 },
  );
}
