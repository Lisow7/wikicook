"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { envoyer } from "@/lib/compte/client";
import styles from "./editeur.module.css";

/**
 * Après l'envoi : recevoir la réponse par e-mail. C'est le réglage « Réponse à mes modifications »
 * de Mon compte, jamais coché d'avance ; rien ne s'affiche sans adresse e-mail.
 */
export function Prevenir() {
  const t = useTranslations("Modifier.prevenir");
  const [oui, setOui] = useState<boolean | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(false);

  useEffect(() => {
    void fetch("/api/compte/avis", { credentials: "same-origin", cache: "no-store" })
      .then(async (r) => {
        if (!r.ok) return;
        const d = (await r.json()) as { email: string | null; modifications: boolean };
        if (d.email) setOui(d.modifications);
      })
      .catch(() => {});
  }, []);

  async function changer(valeur: boolean) {
    setEnvoi(true);
    setErreur(false);
    setOui(valeur);
    const r = await envoyer("/api/compte/avis", { modifications: valeur });
    setEnvoi(false);
    if (r.statut === 200) return;
    setOui(!valeur);
    setErreur(true);
  }

  if (oui === null) return null;
  return (
    <label className={styles.case}>
      <input
        type="checkbox"
        checked={oui}
        aria-disabled={envoi}
        aria-describedby="prevenir-aide"
        onChange={(e) => {
          if (!envoi) void changer(e.target.checked);
        }}
      />
      <span>
        {t("titre")}
        <small id="prevenir-aide" role="status">
          {t(erreur ? "erreur" : oui ? "note" : "aide")}
        </small>
      </span>
    </label>
  );
}
