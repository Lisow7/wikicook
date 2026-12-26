"use client";

import { lazy, Suspense } from "react";
import type { PropsPanne } from "@/components/Panne/Panne";

const Panne = lazy(() =>
  import("@/components/Panne/PanneGenerale").then((m) => ({ default: m.PanneGenerale })),
);

/** Dernier recours : la mise en page commune est tombée. Chargé seulement à ce moment-là. */
export default function Erreur(props: PropsPanne) {
  return (
    <Suspense>
      <Panne {...props} />
    </Suspense>
  );
}
