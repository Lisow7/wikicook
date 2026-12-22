/** Étoiles de fin de recette (CA3.6, planche J5 E3). Pas de commentaire libre (SPEC § 5). */
export const MOTIFS_NOTE = ["facile", "dose", "temps", "epice", "long", "quantites"] as const;
export type MotifNote = (typeof MOTIFS_NOTE)[number];

/** Une moyenne affichée au demi-point près en étoiles, au dixième en chiffres. */
export function etoilesPleines(moyenne: number): { pleines: number; demie: boolean } {
  const borne = Math.min(5, Math.max(0, moyenne));
  const arrondi = Math.round(borne * 2) / 2;
  return { pleines: Math.floor(arrondi), demie: arrondi % 1 !== 0 };
}
