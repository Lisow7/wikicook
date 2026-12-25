/**
 * Un dessin par recette (même `slug`), rangé par région, fidèle à sa liste d'ingrédients : on ne montre
 * jamais un aliment que la fiche ne cite pas. Ajouter un plat : une ligne dans le fichier de sa région,
 * puis `npm run dessins`.
 */
import { graine } from "./pieces.mts";
import { DESSINS as afrique } from "./plats/afrique.mts";
import { DESSINS as ameriques } from "./plats/ameriques.mts";
import { DESSINS as asieDeLEst } from "./plats/asie-de-l-est.mts";
import { DESSINS as asieDuSud } from "./plats/asie-du-sud.mts";
import { DESSINS as asieDuSudEst } from "./plats/asie-du-sud-est.mts";
import { DESSINS as europe } from "./plats/europe.mts";
import { DESSINS as mediterranee } from "./plats/mediterranee.mts";
import { DESSINS as moyenOrient } from "./plats/moyen-orient.mts";

const DESSINS = {
  ...afrique,
  ...ameriques,
  ...asieDeLEst,
  ...asieDuSud,
  ...asieDuSudEst,
  ...europe,
  ...mediterranee,
  ...moyenOrient,
};

/** Chaque dessin, prêt à mettre dans une balise <svg> de -100 à 100. */
export const PLATS = Object.entries(DESSINS).map(([slug, dessiner]) => {
  graine(slug);
  return { slug, svg: dessiner() };
});
