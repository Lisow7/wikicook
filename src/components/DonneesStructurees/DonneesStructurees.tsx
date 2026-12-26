import { serialiserJsonLd } from "@/lib/referencement/serialiser";

/** Données structurées d'une page (JSON-LD), pour les moteurs. Rien à voir ni à entendre. */
export function DonneesStructurees({ donnees }: { donnees: object }) {
  return (
    <script
      type="application/ld+json"
      // Exception justifiée (DECISIONS.md) : JSON sérialisé et échappé par serialiserJsonLd.
      // eslint-disable-next-line react/no-danger
      dangerouslySetInnerHTML={{ __html: serialiserJsonLd(donnees) }}
    />
  );
}
