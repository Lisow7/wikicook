/**
 * Nombre de personnes affiché sur la fiche en ce moment (pas forcément retenu pour la table) :
 * « Aux courses » ajoute les quantités que la personne a sous les yeux.
 */
let actuel: number | null = null;

export function annoncerPersonnes(n: number): void {
  actuel = n;
}

export function personnesAffichees(): number | null {
  return actuel;
}
