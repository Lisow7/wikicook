"use client";

import { useTranslations } from "next-intl";
import { ecrireDuree, etat, restant, type Minuteur } from "@/lib/domain/minuteurs";
import styles from "./ModeCuisine.module.css";

/**
 * Un minuteur en haut de l'écran (planche J2, B1), toujours visible quelle que soit l'étape.
 * Le temps n'est pas annoncé chaque seconde au lecteur d'écran : seulement au départ et à la fin.
 */
export function PastilleMinuteur({
  libelle,
  minuteur,
  maintenant,
  onClick,
}: {
  libelle: string;
  minuteur: Minuteur;
  maintenant: number;
  onClick: () => void;
}) {
  const t = useTranslations("Cuisine");
  const e = etat(minuteur, maintenant);
  const mot = e === "pause" ? t("enPause") : e === "sonne" ? t("fini") : t("enCours");
  const duree = ecrireDuree(restant(minuteur, maintenant));
  return (
    <button
      type="button"
      className={styles.pastille}
      data-etat={e}
      onClick={onClick}
      aria-haspopup="dialog"
    >
      <span className={styles.pastilleNom}>{libelle}</span>
      <span className={styles.pastilleLigne}>
        <span className={styles.pastilleTemps}>{duree}</span>
        <span className={styles.mono}>{mot}</span>
      </span>
      <span className={styles.lecteur}>. {t("ouvrirMinuteurs")}</span>
    </button>
  );
}
