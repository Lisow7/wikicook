"use client";

import { lazy, Suspense, type ComponentProps } from "react";
import type { NoterRecette } from "./NoterRecette";

/**
 * Les étoiles ne servent qu'à la fin de la recette : leur code arrive à ce moment-là, pas à
 * l'ouverture du mode cuisine. Sans réseau, noter est impossible : la place reste vide.
 */
const Noter = lazy(() =>
  import("./NoterRecette").then(
    (m) => ({ default: m.NoterRecette }),
    () => ({ default: () => null }),
  ),
);

export function NoterALaFin(props: ComponentProps<typeof NoterRecette>) {
  return (
    <Suspense fallback={null}>
      <Noter {...props} />
    </Suspense>
  );
}
