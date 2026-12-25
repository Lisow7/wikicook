import { garderHistorique, lireHistorique, useHistorique } from "@/lib/appareil/historique";
import { lireChoix, type Choix } from "@/lib/domain/choix";

/** Ce que l'accueil retient : les étiquettes choisies et le plat de devant. */
type Souvenir = "wkChoix" | "wkPlat";

export const lire = (cle: Souvenir) => lireHistorique(cle);

export const garderPlat = (slug: string) => garderHistorique("wkPlat", slug);

export const garderChoix = (choix: string) => garderHistorique("wkChoix", choix);

/** Les étiquettes choisies, sous la forme « rapide vegan ». */
export const useChoix = () => useHistorique("wkChoix")[0];

export const usePoses = (): Choix[] => lireChoix(useChoix());
