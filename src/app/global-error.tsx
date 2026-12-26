"use client";

import { lazy, Suspense } from "react";
import type { PropsPanne } from "@/components/Panne/Panne";

const Panne = lazy(() =>
  import("@/components/Panne/PanneGenerale").then((m) => ({ default: m.PanneGenerale })),
);

/**
 * Page de panne de tout le site. Ce fichier compte dans le JavaScript de toutes les pages : le dessin
 * et les textes ne sont chargés que si une panne arrive, et par React seul (`next/dynamic` pèse 4 Ko
 * de plus). Pas de `[locale]/error.tsx` en plus : même écran, et 1,5 Ko de trop partout.
 */
export default function Erreur(props: PropsPanne) {
  return (
    <Suspense>
      <Panne {...props} />
    </Suspense>
  );
}
