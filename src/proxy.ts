import createMiddleware from "next-intl/middleware";
import { routing } from "./i18n/routing";

export default createMiddleware(routing);

export const config = {
  // Tout sauf l'API, les fichiers internes de Next.js et les fichiers avec une extension.
  matcher: "/((?!api|_next|_vercel|.*\\..*).*)",
};
