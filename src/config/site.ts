/**
 * Le nom du site n'est écrit qu'ici (SPEC § 14) : « WikiCook » est provisoire.
 * Pour le changer, modifier cette constante et les fichiers de traduction.
 */
export const NOM_DU_SITE = "WikiCook";

/** Adresse publique, pour les liens absolus (canonique, données structurées, partage). */
export const URL_DU_SITE = "https://wikicook.fr";

/**
 * Ouverture aux moteurs de recherche (« on ouvre ») : passe à vrai le jour J.
 * Commande à la fois robots.txt et la balise `robots` de chaque page (voir le layout).
 */
export const OUVERT_AUX_MOTEURS = false;

/**
 * Code de l'invitation permanente du serveur Discord (la fin de discord.gg/…). Vide : le pied de page
 * ne montre pas le lien et /discord n'existe pas. On ne donne que wikicook.fr/discord : si
 * l'invitation change, seul ce code change.
 */
export const INVITATION_DISCORD: string = "";
