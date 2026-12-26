"use client";

import { lazy, Suspense } from "react";
import type { PropsPanne } from "@/components/Panne/Panne";

const Panne = lazy(() =>
  import("@/components/Panne/Panne").then((m) => ({ default: m.PanneCuisine })),
);

/** En pleine cuisine, la page de panne dit que la recette en cours est gardée. */
export default function Erreur(props: PropsPanne) {
  return (
    <Suspense>
      <Panne {...props} />
    </Suspense>
  );
}
