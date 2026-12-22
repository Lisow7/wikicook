"use client";

import { useEffect, useState } from "react";

/**
 * Garder l'écran allumé pendant le mode cuisine (SPEC CA3.4, API Screen Wake Lock).
 * Le système relâche le verrou quand la page passe en arrière-plan : on le redemande au retour.
 * « non » : le navigateur ne le permet pas (on l'explique à l'écran).
 */
export type EtatEcran = "attente" | "oui" | "non";

export function useEcranAllume(): EtatEcran {
  const [etat, setEtat] = useState<EtatEcran>("attente");

  useEffect(() => {
    if (!("wakeLock" in navigator)) {
      const id = setTimeout(() => setEtat("non"));
      return () => clearTimeout(id);
    }
    let verrou: WakeLockSentinel | null = null;
    let actif = true;

    async function demander() {
      if (document.visibilityState !== "visible") return;
      try {
        verrou = await navigator.wakeLock.request("screen");
        if (!actif) {
          void verrou.release();
          return;
        }
        setEtat("oui");
        verrou.addEventListener("release", () => {
          if (actif && document.visibilityState === "visible") setEtat("non");
        });
      } catch {
        // Refusé (économie d'énergie, cadre, permission) : on le dit.
        if (actif) setEtat("non");
      }
    }

    const auRetour = () => void demander();
    void demander();
    document.addEventListener("visibilitychange", auRetour);
    return () => {
      actif = false;
      document.removeEventListener("visibilitychange", auRetour);
      void verrou?.release();
    };
  }, []);

  return etat;
}

/** En ligne ou non (SPEC CA11.4) : un bandeau discret, jamais bloquant. */
export function useEnLigne(): boolean {
  const [enLigne, setEnLigne] = useState(true);
  useEffect(() => {
    const maj = () => setEnLigne(navigator.onLine);
    maj();
    window.addEventListener("online", maj);
    window.addEventListener("offline", maj);
    return () => {
      window.removeEventListener("online", maj);
      window.removeEventListener("offline", maj);
    };
  }, []);
  return enLigne;
}
