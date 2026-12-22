import { ROUTE_RELAIS, optionsCommunes } from "@/lib/observabilite/sentry";

/*
 * Sentry (≈ 60 Ko compressés) est chargé après l'affichage de la page, quand le navigateur est libre :
 * il ne ralentit ni le premier affichage ni les premières interactions (budget JavaScript, SPEC § 10.1).
 * Les erreurs des toutes premières secondes peuvent échapper au suivi : compromis accepté.
 * Hors Vercel (local, CI), il n'est pas chargé du tout.
 */
function chargerSentry() {
  void import("@sentry/nextjs").then((Sentry) => {
    Sentry.init({ ...optionsCommunes, tunnel: ROUTE_RELAIS });
  });
}

if (optionsCommunes.enabled) {
  const quandLibre = () =>
    "requestIdleCallback" in window
      ? window.requestIdleCallback(chargerSentry, { timeout: 5000 })
      : setTimeout(chargerSentry, 2000);
  if (document.readyState === "complete") quandLibre();
  else window.addEventListener("load", quandLibre, { once: true });
}
