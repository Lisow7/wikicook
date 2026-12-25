"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { EtatResume } from "@/lib/compte/resume";
import styles from "./compte.module.css";

/** Ce que montrent « Mon compte » et ses pages quand il n'y a pas (encore) de compte à montrer. */
export function SansCompte({
  etape,
  relire,
}: {
  etape: Exclude<EtatResume["etape"], "pret">;
  relire: () => void;
}) {
  const t = useTranslations("MonCompte");
  if (etape === "lecture") {
    return (
      <p className={styles.aide} aria-busy="true">
        {t("chargement")}
      </p>
    );
  }
  if (etape === "panne") {
    return (
      <div role="alert">
        <p>{t("panne")}</p>
        <button type="button" className={styles.contourLarge} onClick={relire}>
          {t("reessayer")}
        </button>
      </div>
    );
  }
  return (
    <>
      <p>{t(etape === "profil" ? "profilTexte" : "absent")}</p>
      <Link
        prefetch={false}
        href={etape === "profil" ? "/compte/bienvenue" : "/connexion"}
        className={styles.principal}
      >
        {t(etape === "profil" ? "terminer" : "seConnecter")}
      </Link>
    </>
  );
}
