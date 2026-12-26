import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { CSP_PUBLIQUE } from "./src/config/csp";
import { redirectionsDomaine } from "./src/config/domaine";

const entetesDeSecurite = [
  { key: "Content-Security-Policy", value: CSP_PUBLIQUE },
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
    return redirectionsDomaine(process.env);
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
