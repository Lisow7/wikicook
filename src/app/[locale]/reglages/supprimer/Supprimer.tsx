"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { retenirCompte } from "@/lib/appareil/initiale";
import { envoyer, lireCompte } from "@/lib/compte/client";
import styles from "../../compte/compte.module.css";

type Etat = "lecture" | "connecte" | "absent" | "supprime";

export function Supprimer() {
  const t = useTranslations("Compte");
  const [etat, setEtat] = useState<Etat>("lecture");
  const [compris, setCompris] = useState(false);
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    void lireCompte().then((c) => setEtat(c?.connecte ? "connecte" : "absent"));
  }, []);

  async function supprimer() {
    if (!compris) return setErreur(t("comprisErreur"));
    setEnvoi(true);
    const r = await envoyer("/api/compte/supprimer", { confirmation: true });
    setEnvoi(false);
    if (r.statut === 200 || r.statut === 401) {
      retenirCompte(null);
      setEtat("supprime");
    } else setErreur(t("indisponible"));
  }

  if (etat === "supprime") {
    return (
      <p className={styles.aide} role="status">
        {t("supprime")}
      </p>
    );
  }
  if (etat === "absent") return <p className={styles.aide}>{t("pasConnecte")}</p>;

  return (
    <>
      <label className={styles.case}>
        <input
          type="checkbox"
          checked={compris}
          onChange={(e) => {
            setCompris(e.target.checked);
            setErreur("");
          }}
          disabled={etat !== "connecte"}
        />
        <strong>{t("compris")}</strong>
      </label>
      {erreur ? (
        <p className={styles.messageErreur} role="alert">
          {erreur}
        </p>
      ) : null}
      <div className={styles.deux}>
        <Link href="/reglages/donnees" prefetch={false} className={styles.contour}>
          {t("telechargerAvant")}
        </Link>
        <button
          type="button"
          className={styles.danger}
          onClick={() => void supprimer()}
          disabled={envoi || etat !== "connecte"}
        >
          {envoi ? t("envoi") : t("supprimer")}
        </button>
      </div>
    </>
  );
}
