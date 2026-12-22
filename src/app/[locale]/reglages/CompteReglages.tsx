"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { retenirCompte } from "@/lib/appareil/initiale";
import { envoyer, lireCompte, nomFournisseur, type EtatCompte } from "@/lib/compte/client";
import styles from "./reglages.module.css";

/** Rubrique « Compte » des réglages (planche J4 D1) : se connecter, ou nom + se déconnecter. */
export function CompteReglages() {
  const t = useTranslations("Compte");
  const te = useTranslations("Emails");
  const [compte, setCompte] = useState<EtatCompte | null | undefined>(undefined);
  const [message, setMessage] = useState("");

  useEffect(() => {
    void lireCompte().then(setCompte);
  }, []);

  async function deconnecter() {
    await envoyer("/api/compte/deconnexion");
    retenirCompte(null);
    setCompte({ connecte: false });
    setMessage(t("deconnecte"));
  }

  return (
    <>
      <h2 className={styles.rubrique}>{t("compte")}</h2>
      {compte?.connecte ? (
        <div className={styles.ligne}>
          <span>
            {compte.pseudo ?? compte.nomPropose}
            {compte.fournisseur && (
              <span className={styles.sous}>
                {t("parFournisseur", { fournisseur: nomFournisseur(compte.fournisseur) })}
              </span>
            )}
          </span>
          {compte.profil ? (
            <button type="button" className={styles.bouton} onClick={() => void deconnecter()}>
              {t("seDeconnecter")}
            </button>
          ) : (
            <Link prefetch={false} href="/compte/bienvenue" className={styles.bouton}>
              {t("terminerCompte")}
            </Link>
          )}
        </div>
      ) : (
        <Link
          prefetch={false}
          href="/connexion"
          className={styles.lien}
          aria-busy={compte === undefined}
        >
          <span>{t("seConnecter")}</span>
          <span className={styles.valeur}>
            {compte?.indisponible || compte === null ? t("indisponible") : t("nonConnecte")}{" "}
            <span aria-hidden="true">›</span>
          </span>
        </Link>
      )}
      {compte?.connecte && compte.profil && (
        <Link prefetch={false} href="/reglages/emails" className={styles.lien}>
          <span>{te("titre")}</span>
          <span className={styles.valeur}>
            {te("lienAide")} <span aria-hidden="true">›</span>
          </span>
        </Link>
      )}
      <p className={styles.message} role="status">
        {message}
      </p>
    </>
  );
}
