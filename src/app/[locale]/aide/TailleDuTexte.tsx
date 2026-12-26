"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { choisirTaille, lireTaille, TAILLES, type Taille } from "@/lib/appareil/apparence";
import { Segments } from "../reglages/Segments";

/** Le même réglage que dans « Réglages », en toutes lettres et là où l'on cherche de l'aide. */
export function TailleDuTexte() {
  const t = useTranslations("Reglages");
  const [taille, setTaille] = useState<Taille | null>(null);

  useEffect(() => {
    // Lue après l'affichage : la page est statique, identique pour tous.
    void Promise.resolve().then(() => setTaille(lireTaille()));
  }, []);

  return (
    <Segments
      legende={t("taille")}
      nom="taille"
      choix={TAILLES}
      valeur={taille}
      libelle={(c) => t(`taillesLecteur.${c}`)}
      changer={(c) => {
        setTaille(c);
        choisirTaille(c);
      }}
    />
  );
}
