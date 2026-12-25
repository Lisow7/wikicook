/**
 * « Une semaine est prévue », relu avant le premier affichage : « Ma semaine » montre tout de suite
 * ses nappes, ou l'invitation à la remplir, sans passer de l'une à l'autre.
 */
export const CLE_SEMAINE = "wk-semaine";

export function marquerSemaine(prevue: boolean): void {
  const { dataset } = document.documentElement;
  if (prevue) dataset.semaine = "";
  else delete dataset.semaine;
  try {
    if (prevue) localStorage.setItem(CLE_SEMAINE, "1");
    else localStorage.removeItem(CLE_SEMAINE);
  } catch {
    // Stockage refusé : l'invitation s'affichera un instant à la prochaine visite.
  }
}
