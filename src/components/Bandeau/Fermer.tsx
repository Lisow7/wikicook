"use client";

import { useEffect, type ReactNode } from "react";
import { cacherAnnonce, fermerAnnonce } from "@/lib/appareil/annonce";

/** La croix de l'annonce. La page est construite à l'avance : passé la date, l'annonce se cache ici. */
export function Fermer({
  cle,
  fin,
  libelle,
  children,
}: {
  cle: string;
  fin: number;
  libelle: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (Date.now() > fin) cacherAnnonce(cle);
  }, [cle, fin]);
  return (
    <button type="button" aria-label={libelle} onClick={() => fermerAnnonce(cle)}>
      {children}
    </button>
  );
}
