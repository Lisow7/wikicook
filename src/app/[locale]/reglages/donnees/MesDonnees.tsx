"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { effacerPreferences, lirePreferences } from "@/lib/appareil/apparence";
import { remplacerCarnet } from "@/lib/appareil/carnet";
import { toutEffacer, toutLire } from "@/lib/appareil/stockage";
import { Link } from "@/i18n/navigation";
import { lireCompte } from "@/lib/compte/client";
import styles from "../reglages.module.css";

/** Ce que la base garde sur le compte, ou une trace de l'échec (le fichier part quand même). */
async function lireDonneesCompte(): Promise<unknown> {
  try {
    const r = await fetch("/api/compte/donnees", { credentials: "same-origin", cache: "no-store" });
    return r.ok ? await r.json() : { erreur: r.status };
  } catch {
    return { erreur: "hors-ligne" };
  }
}

/** Télécharger un fichier JSON, ou tout effacer sur l'appareil (CA8.3). */
export function MesDonnees() {
  const t = useTranslations("Donnees");
  const tc = useTranslations("Compte");
  const [message, setMessage] = useState("");
  const [connecte, setConnecte] = useState(false);

  useEffect(() => {
    void lireCompte().then((c) => setConnecte(Boolean(c?.connecte)));
  }, []);

  async function telecharger() {
    const donnees = {
      format: "wikicook-donnees",
      version: 1,
      exporteLe: new Date().toISOString(),
      appareil: await toutLire(),
      preferences: lirePreferences(),
      compte: connecte ? await lireDonneesCompte() : null,
    };
    const blob = new Blob([JSON.stringify(donnees, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const lien = document.createElement("a");
    lien.href = url;
    lien.download = `mes-donnees-${new Date().toISOString().slice(0, 10)}.json`;
    lien.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function effacer() {
    if (!window.confirm(t("effacerConfirmer"))) return;
    const ok = await toutEffacer();
    effacerPreferences();
    if (ok) await remplacerCarnet({});
    setMessage(ok ? t("efface") : t("effaceErreur"));
  }

  return (
    <>
      {connecte && (
        <>
          <h2 className={styles.rubrique}>{tc("surCompte")}</h2>
          <p className={styles.texte}>{tc("surCompteTexte")}</p>
        </>
      )}
      <section className={styles.bloc}>
        <h2>{t("telecharger")}</h2>
        <p>{t("telechargerTexte")}</p>
        <button type="button" className={styles.bouton} onClick={() => void telecharger()}>
          {t("telechargerBouton")}
        </button>
      </section>
      <section className={styles.bloc}>
        <h2>{t("effacer")}</h2>
        <p>{t("effacerTexte")}</p>
        <button type="button" className={styles.bouton} onClick={() => void effacer()}>
          {t("effacerBouton")}
        </button>
        <p className={styles.message} role="status">
          {message}
        </p>
      </section>
      {connecte && (
        <p>
          <Link prefetch={false} href="/reglages/supprimer" className={styles.danger}>
            {tc("supprimerLien")}
          </Link>
        </p>
      )}
    </>
  );
}
