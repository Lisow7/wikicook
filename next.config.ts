import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { redirectionDiscord } from "./src/config/discord";
import { redirectionsDomaine } from "./src/config/domaine";

const enDev = process.env.NODE_ENV === "development";

/**
 * CSP des pages publiques : fixe, sans nonce, pour garder le rendu statique (SPEC § 8.3).
 *
 * Constaté le 14/12/2026 par le test e2e « aucune erreur dans la console » : Next.js
 * injecte des scripts en ligne (données React) que ni SRI ni `'self'` n'autorisent.
 * Sans nonce, il faut donc `'unsafe-inline'` pour les scripts sur les pages statiques.
 * La protection contre l'injection repose alors sur : l'échappement de React, l'interdiction
 * de `dangerouslySetInnerHTML` (règle ESLint), le Markdown assaini, et le reste de la CSP
 * (aucun domaine extérieur, `object-src 'none'`, `base-uri`, `form-action`, `frame-ancestors`).
 * Les pages privées (compte, relecture) recevront une CSP à nonce au jalon 4.
 *
 * Chaque domaine extérieur ajouté ici (Supabase, Turnstile, Sentry) doit être justifié
 * dans DECISIONS.md. Turnstile (anti-robot, jalon 5) : script et cadre de Cloudflare,
 * chargés seulement par le formulaire « Signaler ».
 */
const TURNSTILE = "https://challenges.cloudflare.com";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${TURNSTILE}${enDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "worker-src 'self'",
  "manifest-src 'self'",
  "font-src 'self'",
  "connect-src 'self'",
  `frame-src ${TURNSTILE}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ");

const entetesDeSecurite = [
  { key: "Content-Security-Policy", value: csp },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()",
  },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  experimental: {
    sri: { algorithm: "sha256" },
  },
  async redirects() {
    return [...redirectionsDomaine(process.env), ...redirectionDiscord()];
  },
  async rewrites() {
    // Une recette pas encore dessinée montre l'assiette vide, partout où son dessin est attendu.
    return [
      { source: "/dessins/:plat(.*)-petit.webp", destination: "/dessins/assiette-petit.webp" },
      { source: "/dessins/:plat(.*).webp", destination: "/dessins/assiette.webp" },
    ];
  },
  async headers() {
    return [
      { source: "/(.*)", headers: entetesDeSecurite },
      // Dessins et photos changent rarement : gardés un jour, puis revus en arrière-plan.
      {
        source: "/:genre(dessins|photos)/(.*)",
        headers: [
          { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
        ],
      },
      // Le service worker doit toujours être relu : une ancienne version ne reste jamais en place.
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Content-Type", value: "application/javascript; charset=utf-8" },
        ],
      },
    ];
  },
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
