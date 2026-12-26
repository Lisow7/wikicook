"use client";

import { lazy, Suspense } from "react";
import type { PropsPanne } from "@/components/Panne/Panne";

const Panne = lazy(() => import("@/components/Panne/Panne").then((m) => ({ default: m.Panne })));

/**
 * Page de panne. Ce fichier compte dans le JavaScript de toutes les pages : le dessin et les textes
 * ne sont chargés que si une panne arrive, et par React seul (`next/dynamic` pèse 4 Ko de plus).
 */
export default function Erreur(props: PropsPanne) {
  return (
    <Suspense>
      <Panne {...props} />
    </Suspense>
  );
}
