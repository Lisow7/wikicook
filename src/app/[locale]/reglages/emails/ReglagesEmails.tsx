"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { envoyer } from "@/lib/compte/client";
import styles from "../reglages.module.css";

type Choix = "signalement" | "modifications";
type Etat =
  | { etape: "chargement" }
  | { etape: "deconnecte" }
  | { etape: "indisponible" }
  | { etape: "pret"; email: string | null; signalement: boolean; modifications: boolean };

/** Les deux interrupteurs (planche J6 A6). Chaque changement est enregistré tout de suite. */
export function ReglagesEmails() {
  const t = useTranslations("Emails");
  const [etat, setEtat] = useState<Etat>({ etape: "chargement" });
  const [message, setMessage] = useState("");
  const [envoi, setEnvoi] = useState(false);

  useEffect(() => {
    void fetch("/api/compte/avis", { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401 || r.status === 403) return setEtat({ etape: "deconnecte" });
        if (!r.ok) return setEtat({ etape: "indisponible" });
        const d = (await r.json()) as {
          email: string | null;
          signalement: boolean;
          modifications: boolean;
        };
        setEtat({ etape: "pret", ...d });
      })
      .catch(() => setEtat({ etape: "indisponible" }));
  }, []);

  async function basculer(choix: Choix) {
    if (etat.etape !== "pret" || envoi) return;
    const valeur = !etat[choix];
    setEnvoi(true);
    setEtat({ ...etat, [choix]: valeur });
    try {
      const r = await envoyer("/api/compte/avis", { [choix]: valeur });
      if (r.statut !== 200) throw new Error(String(r.statut));
      setMessage(t(valeur ? "active" : "desactive"));
    } catch {
      setEtat({ ...etat, [choix]: !valeur });
      setMessage(t("pasEnregistre"));
    } finally {
      setEnvoi(false);
    }
  }

  if (etat.etape === "chargement") {
    return (
      <p className={styles.texte} aria-busy="true">
        {t("chargement")}
      </p>
    );
  }
  if (etat.etape === "deconnecte") {
    return (
      <p className={styles.texte}>
        {t("connexionRequise")}{" "}
        <Link prefetch={false} href="/connexion">
          {t("seConnecter")}
        </Link>
      </p>
    );
  }
  if (etat.etape === "indisponible") {
    return (
      <p className={styles.texte} role="alert">
        {t("indisponible")}
      </p>
    );
  }
  return (
    <>
      <h2 className={styles.rubrique}>{t("votreAdresse")}</h2>
      <p className={styles.adresse}>{etat.email ?? t("sansAdresse")}</p>
      <p className={styles.aide}>{t("adresseAide")}</p>
      <h2 className={styles.rubrique}>{t("ceQueNousEnvoyons")}</h2>
      {(["signalement", "modifications"] as const).map((c) => (
        <label key={c} className={styles.interrupteur}>
          <span>
            <span className={styles.intitule}>{t(`${c}.titre`)}</span>
            <span className={styles.sous}>{t(`${c}.aide`)}</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            checked={etat[c]}
            disabled={envoi || !etat.email}
            onChange={() => void basculer(c)}
          />
        </label>
      ))}
      <p className={styles.message} role="status">
        {message}
      </p>
    </>
  );
}
