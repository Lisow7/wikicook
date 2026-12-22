import { useEffect, useRef, useState, type RefObject } from "react";
import { raccourcisActifs } from "@/lib/appareil/raccourcis";

/** On écrit ou on choisit dans une fenêtre : les lettres gardent leur sens habituel. */
const SAISIE = 'textarea, select, [contenteditable], input:not([type="checkbox"], [type="radio"])';

/**
 * Raccourcis d'une seule touche en relecture (planche F12, E2) : J et K pour changer de ligne,
 * V, D et R pour décider. Coupés avec « / » dans les réglages (WCAG 2.1.4). Rend vrai s'ils sont
 * actifs, pour montrer la lettre sur les boutons.
 */
export function useTouches(
  zone: RefObject<HTMLElement | null>,
  actions: Record<string, (() => void) | false>,
): boolean {
  const [actifs, setActifs] = useState(false);
  const courantes = useRef(actions);

  useEffect(() => {
    courantes.current = actions;
  });

  useEffect(() => {
    // Lu après l'affichage : la page est statique, identique pour tous.
    void Promise.resolve().then(() => setActifs(raccourcisActifs()));
    const touche = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const action = courantes.current[e.key.toLowerCase()];
      // Autre onglet affiché, fenêtre ouverte ou raccourcis coupés : rien.
      if (!action || !zone.current?.offsetParent || !raccourcisActifs()) return;
      if (document.querySelector("dialog[open]")) return;
      if (e.target instanceof Element && e.target.closest(SAISIE)) return;
      e.preventDefault();
      action();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, [zone]);

  return actifs;
}

/** La file et ce qu'on relit tiennent côte à côte (même seuil que relecture.module.css). */
export function grandEcran(): boolean {
  return window.matchMedia("(min-width: 900px)").matches;
}
