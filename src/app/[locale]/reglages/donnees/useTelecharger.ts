"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { lireAEviter } from "@/lib/appareil/eviter";
import { enregistrerFichier, reunirDonnees } from "@/lib/compte/export";
import type { Allergene } from "@/lib/domain/etiquettes";

/** `lisible` : une page à lire ; `complet` : le JSON avec tout, pour un autre site. */
export type Forme = "lisible" | "complet";

/** Télécharger ses données, depuis « Mes données » ou juste avant de supprimer son compte. */
export function useTelecharger(langue: "fr" | "en") {
  const t = useTranslations();
  const [message, setMessage] = useState("");
  const [enCours, setEnCours] = useState(false);

  async function telecharger(forme: Forme) {
    setEnCours(true);
    setMessage("");
    const donnees = await reunirDonnees();
    if (donnees) {
      const nom = `${t("Lisible.fichier")}-${donnees.exporteLe.slice(0, 10)}`;
      if (forme === "complet") {
        enregistrerFichier(JSON.stringify(donnees, null, 2), "application/json", `${nom}.json`);
      } else {
        // Chargé au clic seulement : la page à lire ne pèse rien pour les autres visites.
        const { pageLisible } = await import("@/lib/compte/lisible");
        const connus = Object.keys(t.raw("Lexique.allergene") as Record<Allergene, string>);
        const { regime, allergenes } = lireAEviter(connus as Allergene[]);
        const evite = [
          ...(regime ? [t(`MaTable.regimes.${regime}`)] : []),
          ...allergenes.map((a) => t(`Lexique.allergene.${a}`)),
        ].join(", ");
        const page = pageLisible(
          donnees,
          langue,
          (cle, valeurs) => t(cle as Parameters<typeof t>[0], valeurs),
          evite,
        );
        enregistrerFichier(page, "text/html", `${nom}.html`);
      }
    }
    setMessage(t(donnees ? "Donnees.telecharge" : "Donnees.telechargeErreur"));
    setEnCours(false);
  }

  return { telecharger, message, enCours };
}
