/**
 * Hors connexion (SPEC CA11.1 et CA11.3) : enregistre le service worker (public/sw.js) et lui
 * demande de garder la page ouverte et ses fichiers, pour qu'une recette déjà ouverte reste
 * lisible et cuisinable sans réseau.
 */
export async function preparerHorsConnexion(pages: readonly string[]): Promise<void> {
  if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
  try {
    await navigator.serviceWorker.register("/sw.js", { scope: "/" });
    const pret = await navigator.serviceWorker.ready;
    // Les fichiers déjà chargés avant que le service worker soit actif : on les lui confie.
    const fichiers = performance
      .getEntriesByType("resource")
      .map((r) => r.name)
      .filter((u) => {
        const url = new URL(u, location.href);
        return url.origin === location.origin && /^\/(_next\/static|dessins)\//.test(url.pathname);
      });
    pret.active?.postMessage({ type: "garder", urls: [...pages, ...fichiers] });
  } catch {
    // Pas de service worker (navigation privée, réglage) : le site marche, mais pas hors ligne.
  }
}
