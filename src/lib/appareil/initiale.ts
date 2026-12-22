/**
 * L'initiale du compte, gardée sur l'appareil seulement : les pages sont statiques, l'en-tête sait
 * ainsi dès le premier affichage s'il montre « Se connecter » ou le rond du compte. Ce n'est
 * qu'un affichage : la session reste dans des cookies que seul notre serveur lit.
 */
export const CLE_COMPTE = "wk-compte";

export function montrerInitiale(initiale: string | null): void {
  const d = document.documentElement;
  if (initiale) {
    d.dataset.compte = "";
    d.style.setProperty("--initiale", JSON.stringify(initiale));
  } else {
    delete d.dataset.compte;
    d.style.removeProperty("--initiale");
  }
}

/** Le nom du compte connecté, ou `null` après une déconnexion. */
export function retenirCompte(nom: string | null): void {
  const initiale = nom === null ? null : ([...nom.trim()][0] ?? "?").toLocaleUpperCase();
  try {
    if (initiale) localStorage.setItem(CLE_COMPTE, initiale);
    else localStorage.removeItem(CLE_COMPTE);
  } catch {
    // Stockage refusé : l'affichage vaut pour cette page seulement.
  }
  montrerInitiale(initiale);
}
