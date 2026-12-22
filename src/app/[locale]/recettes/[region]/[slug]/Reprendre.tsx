"use client";

import NextLink from "next/link";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  lireRecetteEnCours,
  oublierRecetteEnCours,
  type RecetteEnCours,
} from "@/lib/appareil/cuisine";
import { preparerHorsConnexion } from "@/lib/appareil/horsConnexion";
import { etat } from "@/lib/domain/minuteurs";
import styles from "./page.module.css";

/**
 * « Vous en étiez à l'étape N · Reprendre » (CA3.5, planche J2 C2), seulement s'il y a une
 * recette en cours sur l'appareil. Prépare aussi la lecture hors connexion de la fiche (CA11.3).
 */
export function Reprendre() {
  const t = useTranslations("Recette");
  const [enCours, setEnCours] = useState<RecetteEnCours | null>(null);
  const [minuteurs, setMinuteurs] = useState(0);

  useEffect(() => {
    let actif = true;
    void lireRecetteEnCours().then((r) => {
      if (!actif) return;
      setEnCours(r);
      const maintenant = Date.now();
      setMinuteurs(r ? r.minuteurs.filter((m) => etat(m, maintenant) !== "fini").length : 0);
    });
    void preparerHorsConnexion([location.pathname]);
    return () => {
      actif = false;
    };
  }, []);

  if (!enCours) return null;

  return (
    <div className={styles.reprendre}>
      <p className={styles.reprendreTexte}>
        <span className={styles.reprendreSurTitre}>
          {enCours.titre}
          {minuteurs > 0 && ` · ${t("reprendreMinuteurs", { n: minuteurs })}`}
        </span>
        <span className={styles.reprendreTitre}>
          {enCours.ecran > enCours.total
            ? t("reprendreFin")
            : t("reprendreEtape", { n: Math.max(1, enCours.ecran) })}
        </span>
      </p>
      <NextLink href={enCours.adresse} className={styles.reprendreBouton}>
        {t("reprendre")}
      </NextLink>
      <button
        type="button"
        className={styles.abandonner}
        onClick={() => {
          setEnCours(null);
          void oublierRecetteEnCours();
        }}
      >
        {t("abandonner")}
      </button>
    </div>
  );
}
