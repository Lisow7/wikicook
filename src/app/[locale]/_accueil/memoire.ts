import { useSyncExternalStore } from "react";
import { lireChoix, type Choix } from "@/lib/domain/choix";

/**
 * Ce que l'accueil retient (étiquettes choisies, plat de devant) vit dans son entrée d'historique :
 * il est encore là en revenant d'une recette, et il ne passe jamais par une adresse, donc jamais
 * par le serveur (un régime en dit long).
 */
type Souvenir = "wkChoix" | "wkPlat";
const CHANGE = "wk-choix";

export const lire = (cle: Souvenir) =>
  ((window.history.state as Record<string, unknown> | null)?.[cle] ?? "") as string;

const retenir = (cle: Souvenir, valeur: string) =>
  window.history.replaceState({ ...window.history.state, [cle]: valeur }, "");

export const garderPlat = (slug: string) => retenir("wkPlat", slug);

export function garderChoix(choix: string) {
  retenir("wkChoix", choix);
  window.dispatchEvent(new Event(CHANGE));
}

function ecouter(prevenir: () => void) {
  // « Accueil » touché depuis l'accueil : nouvelle entrée d'historique, donc retour au départ.
  const { navigation } = window as { navigation?: EventTarget };
  window.addEventListener(CHANGE, prevenir);
  navigation?.addEventListener("currententrychange", prevenir);
  return () => {
    window.removeEventListener(CHANGE, prevenir);
    navigation?.removeEventListener("currententrychange", prevenir);
  };
}

/** Les étiquettes choisies, sous la forme « rapide vegan ». */
export const useChoix = () =>
  useSyncExternalStore(
    ecouter,
    () => lire("wkChoix"),
    () => "",
  );

export const usePoses = (): Choix[] => lireChoix(useChoix());
