/** L'annonce du site que cette personne a fermée : une seule clé, la suivante s'affichera. */
export const CLE_ANNONCE = "wk-annonce";

export function cacherAnnonce(cle: string): void {
  document.documentElement.dataset.annonce = cle;
}

export function fermerAnnonce(cle: string): void {
  cacherAnnonce(cle);
  // Le bouton disparaît : le clavier repart du début de la page.
  document.getElementById("contenu")?.focus({ preventScroll: true });
  try {
    localStorage.setItem(CLE_ANNONCE, cle);
  } catch {
    // Stockage refusé : fermée pour cette page seulement.
  }
}
