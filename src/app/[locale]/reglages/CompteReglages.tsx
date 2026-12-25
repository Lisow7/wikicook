"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { lireCompte, type EtatCompte } from "@/lib/compte/client";
import styles from "./reglages.module.css";

/** Rubrique « Compte » des réglages : se connecter, ou aller à « Mon compte », où tout se règle. */
export function CompteReglages({ monCompte }: { monCompte: string }) {
  const t = useTranslations("Compte");
  const [compte, setCompte] = useState<EtatCompte | null | undefined>(undefined);

  useEffect(() => {
    void lireCompte().then(setCompte);
  }, []);

  const ligne = compte?.connecte
    ? compte.profil
      ? ({ vers: "/compte", nom: monCompte, valeur: compte.pseudo } as const)
      : ({ vers: "/compte/bienvenue", nom: t("terminerCompte"), valeur: "" } as const)
    : ({
        vers: "/connexion",
        nom: t("seConnecter"),
        valeur: compte?.indisponible || compte === null ? t("indisponible") : t("nonConnecte"),
      } as const);

  return (
    <>
      <h2 className={styles.rubrique}>{t("compte")}</h2>
      <Link
        prefetch={false}
        href={ligne.vers}
        className={styles.lien}
        aria-busy={compte === undefined}
      >
        <span>{ligne.nom}</span>
        <span className={styles.valeur}>
          {ligne.valeur} <span aria-hidden="true">›</span>
        </span>
      </Link>
    </>
  );
}
