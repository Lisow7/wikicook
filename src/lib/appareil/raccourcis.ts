/**
 * Raccourcis clavier d'une seule touche (« / » pour la recherche), propres à l'appareil.
 * On doit pouvoir les couper (WCAG 2.1.4) : la dictée vocale ou un geste involontaire peut les
 * déclencher. Actifs par défaut ; « non » dans localStorage les coupe.
 */
export const CLE_RACCOURCIS = "wk-raccourcis";

export function raccourcisActifs(): boolean {
  try {
    return localStorage.getItem(CLE_RACCOURCIS) !== "non";
  } catch {
    return true;
  }
}

export function choisirRaccourcis(actifs: boolean): void {
  try {
    if (actifs) localStorage.removeItem(CLE_RACCOURCIS);
    else localStorage.setItem(CLE_RACCOURCIS, "non");
  } catch {
    // Stockage refusé : le réglage ne peut pas être retenu.
  }
}
