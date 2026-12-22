/**
 * Les 8 grandes régions culinaires (couleurs dans src/styles/tokens.css, `--region-<id>`).
 * Les adresses sont traduites (CA14.4) : `/fr/recettes/asie-du-sud/…`, `/en/recipes/south-asia/…`.
 */
export const REGIONS = [
  { id: "europe", fr: { slug: "europe", nom: "Europe" }, en: { slug: "europe", nom: "Europe" } },
  {
    id: "mediterranee",
    fr: { slug: "mediterranee", nom: "Méditerranée" },
    en: { slug: "mediterranean", nom: "Mediterranean" },
  },
  {
    id: "moyen-orient",
    fr: { slug: "moyen-orient", nom: "Moyen-Orient" },
    en: { slug: "middle-east", nom: "Middle East" },
  },
  { id: "afrique", fr: { slug: "afrique", nom: "Afrique" }, en: { slug: "africa", nom: "Africa" } },
  {
    id: "asie-du-sud",
    fr: { slug: "asie-du-sud", nom: "Asie du Sud" },
    en: { slug: "south-asia", nom: "South Asia" },
  },
  {
    id: "asie-de-l-est",
    fr: { slug: "asie-de-l-est", nom: "Asie de l’Est" },
    en: { slug: "east-asia", nom: "East Asia" },
  },
  {
    id: "asie-du-sud-est",
    fr: { slug: "asie-du-sud-est", nom: "Asie du Sud-Est" },
    en: { slug: "southeast-asia", nom: "Southeast Asia" },
  },
  {
    id: "ameriques",
    fr: { slug: "ameriques", nom: "Amériques" },
    en: { slug: "americas", nom: "Americas" },
  },
] as const;

export type Region = (typeof REGIONS)[number];
export type IdRegion = Region["id"];
export type Langue = "fr" | "en";

export function regionParId(id: string): Region | undefined {
  return REGIONS.find((r) => r.id === id);
}

export function regionParSlug(langue: Langue, slug: string): Region | undefined {
  return REGIONS.find((r) => r[langue].slug === slug);
}
