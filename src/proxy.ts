import { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { cspRelecture, estRelecture } from "./config/csp";
import { routing } from "./i18n/routing";
import { SCRIPT_APPAREIL } from "./lib/appareil/apparence";

const langues = createMiddleware(routing);

export default function proxy(requete: NextRequest) {
  if (!estRelecture(requete.nextUrl.pathname)) return langues(requete);
  const nonce = Buffer.from(crypto.getRandomValues(new Uint8Array(16))).toString("base64");
  const csp = cspRelecture(nonce, SCRIPT_APPAREIL);
  // Next.js lit le nonce dans l'en-tête de la requête et le pose sur ses propres scripts.
  const entetes = new Headers(requete.headers);
  entetes.set("Content-Security-Policy", csp);
  const reponse = langues(new NextRequest(requete, { headers: entetes }));
  reponse.headers.set("Content-Security-Policy", csp);
  return reponse;
}

export const config = {
  // Tout sauf l'API, les fichiers internes de Next.js et les fichiers avec une extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
