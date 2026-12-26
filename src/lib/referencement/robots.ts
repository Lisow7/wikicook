import type { MetadataRoute } from "next";
import { URL_DU_SITE } from "@/config/site";

/**
 * Règles des robots (décision du 2026-12-14 : « citer oui, entraîner non »).
 *
 * - Les moteurs de recherche et les assistants IA qui citent leurs sources peuvent lire le site.
 * - Les robots qui collectent des textes pour entraîner des modèles sont refusés.
 *
 * Bloquer Google-Extended ne retire pas WikiCook des résumés IA de Google : ils passent par Googlebot.
 * Listes à revoir à chaque nouveau robot documenté par son éditeur.
 */
export const ROBOTS_ENTRAINEMENT = [
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "Amazonbot",
  "MistralAI-Training",
  "CCBot",
  "Bytespider",
] as const;

/**
 * Seule l'API est fermée ici. Compte, carnet, recherche… portent « noindex » : fermées dans
 * robots.txt, Google ne pourrait pas lire cette consigne et afficherait quand même leur adresse.
 */
export const CHEMINS_PRIVES = ["/api/"] as const;

/** `publie` passe à vrai à l'ouverture publique (`OUVERT_AUX_MOTEURS`) ; avant, rien n'est indexé. */
export function reglesRobots(publie: boolean): MetadataRoute.Robots {
  if (!publie) {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: [
      { userAgent: [...ROBOTS_ENTRAINEMENT], disallow: "/" },
      { userAgent: "*", allow: "/", disallow: [...CHEMINS_PRIVES] },
    ],
    sitemap: `${URL_DU_SITE}/sitemap.xml`,
  };
}
