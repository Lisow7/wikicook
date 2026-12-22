/** Pastille de l'icône carnet (planche J4, A1) : quelque chose vient d'y être ajouté. */
export const CLE_NOUVEAU = "wk-carnet-nouveau";

export function signalerNouveau(): void {
  try {
    localStorage.setItem(CLE_NOUVEAU, "1");
  } catch {
    // Stockage refusé : la pastille vaut pour cette page seulement.
  }
  document.documentElement.dataset.carnetNouveau = "";
}

export function oublierNouveau(): void {
  try {
    localStorage.removeItem(CLE_NOUVEAU);
  } catch {
    // Rien à faire.
  }
  delete document.documentElement.dataset.carnetNouveau;
}
