import { useEffect, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { raccourcisActifs } from "@/lib/appareil/raccourcis";

/** On écrit ou on choisit dans une fenêtre : les lettres gardent leur sens habituel. */
const SAISIE = 'textarea, select, [contenteditable], input:not([type="checkbox"], [type="radio"])';

/**
 * Raccourcis d'une seule touche dans la boîte « À faire » : J et K pour changer de ligne, A pour
 * accepter, R pour refuser. Une décision reste annulable 10 secondes. Coupés avec « / » dans les
 * réglages (WCAG 2.1.4). Rend vrai s'ils sont actifs, pour montrer la lettre sur les boutons.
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
      // Boîte cachée, fenêtre ouverte ou raccourcis coupés : rien.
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

const COTE_A_COTE = "(min-width: 900px)";

function suivreEcran(prevenir: () => void) {
  const m = window.matchMedia(COTE_A_COTE);
  m.addEventListener("change", prevenir);
  return () => m.removeEventListener("change", prevenir);
}

/** La liste et la demande ouverte tiennent côte à côte. */
export function useGrandEcran(): boolean {
  return useSyncExternalStore(
    suivreEcran,
    () => window.matchMedia(COTE_A_COTE).matches,
    () => false,
  );
}
