"use client";

import { useEffect } from "react";

/** Assez long pour lire le message et atteindre « Annuler », même lentement (WCAG 2.2.1). */
const DELAI = 10_000;

/**
 * Efface un message passager. Tant que le pointeur ou le clavier est dessus (`data-message`), il
 * reste : le bouton « Annuler » ne disparaît jamais sous le doigt.
 */
export function useMessagePassager(message: unknown, effacer: () => void) {
  useEffect(() => {
    if (!message) return;
    let minuterie = setTimeout(function essayer() {
      if (document.querySelector("[data-message]:is(:hover, :focus-within)"))
        minuterie = setTimeout(essayer, 2000);
      else effacer();
    }, DELAI);
    return () => clearTimeout(minuterie);
    // `effacer` ne fait que vider l'état : seul un nouveau message relance l'attente.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);
}
