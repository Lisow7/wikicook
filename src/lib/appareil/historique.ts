"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * Un choix fait dans une page (étiquettes, filtres, tri), gardé dans l'entrée d'historique du
 * navigateur : il est encore là en revenant d'une recette, et il ne passe jamais par une adresse,
 * donc jamais par le serveur (un régime en dit long).
 */
const CHANGE = "wk-historique";

export const lireHistorique = (cle: string) =>
  ((window.history.state as Record<string, unknown> | null)?.[cle] ?? "") as string;

export function garderHistorique(cle: string, valeur: string) {
  window.history.replaceState({ ...window.history.state, [cle]: valeur }, "");
  window.dispatchEvent(new Event(CHANGE));
}

function ecouter(prevenir: () => void) {
  // Même page rouverte depuis le menu : nouvelle entrée d'historique, donc retour au départ.
  const { navigation } = window as { navigation?: EventTarget };
  window.addEventListener(CHANGE, prevenir);
  navigation?.addEventListener("currententrychange", prevenir);
  return () => {
    window.removeEventListener(CHANGE, prevenir);
    navigation?.removeEventListener("currententrychange", prevenir);
  };
}

export function useHistorique(cle: string): [string, (valeur: string) => void] {
  const valeur = useSyncExternalStore(
    ecouter,
    () => lireHistorique(cle),
    () => "",
  );
  return [valeur, useCallback((v: string) => garderHistorique(cle, v), [cle])];
}
