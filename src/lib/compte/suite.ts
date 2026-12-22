/**
 * Page où revenir après la connexion (ex. : l'éditeur d'une fiche). Seuls les chemins internes
 * du site sont acceptés, pour qu'un lien piégé ne renvoie pas vers un autre site.
 */
const CHEMIN = /^\/(fr|en)(\/[a-z0-9-]+){1,4}$/;

export function suiteValide(valeur: string | null | undefined): string | null {
  return valeur && valeur.length <= 200 && CHEMIN.test(valeur) ? valeur : null;
}
