"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { retenirCompte } from "@/lib/appareil/initiale";
import { viderAppareil } from "@/lib/appareil/vider";
import { envoyer, lireCompte } from "@/lib/compte/client";
import styles from "../reglages.module.css";
import { useTelecharger } from "./useTelecharger";

/**
 * Ce qui est gardé et où, deux fichiers à emporter, et vider l'appareil. Avec un compte, vider ferme
 * d'abord la session : sinon la synchronisation ramènerait le carnet dès l'ouverture suivante.
 */
export function MesDonnees({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("Donnees");
  const [connecte, setConnecte] = useState(false);
  const [message, setMessage] = useState("");
  const [enCours, setEnCours] = useState(false);
  const fichier = useTelecharger(langue);

  useEffect(() => {
    void lireCompte().then((c) => setConnecte(Boolean(c?.connecte)));
  }, []);

  async function vider() {
    if (!window.confirm(t(connecte ? "effacerConfirmerCompte" : "effacerConfirmer"))) return;
    setEnCours(true);
    setMessage("");
    if (connecte && (await envoyer("/api/compte/deconnexion")).statut !== 200) {
      setMessage(t("effaceSession"));
    } else {
      retenirCompte(null);
      const ok = await viderAppareil();
      setMessage(t(!ok ? "effaceErreur" : connecte ? "effaceCompte" : "efface"));
      setConnecte(false);
    }
    setEnCours(false);
  }

  return (
    <>
      {connecte && (
        <>
          <h2 className={styles.rubrique}>{t("surCompte")}</h2>
          <ul className={styles.liste}>
            <li>{t("compte1")}</li>
            <li>{t("compte2")}</li>
            <li>{t("compte3")}</li>
            <li>{t("compte4")}</li>
          </ul>
        </>
      )}
      <h2 className={styles.rubrique}>{t(connecte ? "appareilSeul" : "appareil")}</h2>
      <ul className={styles.liste}>
        {!connecte && <li>{t("appareil0")}</li>}
        <li>{t("appareil1")}</li>
        <li>{t("appareil2")}</li>
      </ul>
      {!connecte && <p className={styles.aide}>{t("sansCompte")}</p>}

      <div className={styles.boutons}>
        <button
          type="button"
          className={`${styles.bouton} ${styles.plein}`}
          disabled={fichier.enCours}
          onClick={() => void fichier.telecharger("lisible")}
        >
          {t("lisible")}
        </button>
        <button
          type="button"
          className={styles.bouton}
          disabled={fichier.enCours}
          onClick={() => void fichier.telecharger("complet")}
        >
          {t("complet")}
        </button>
      </div>
      <p className={styles.aide}>{t("lisibleAide")}</p>
      <p className={styles.message} role="status">
        {fichier.message}
      </p>

      <h2 className={styles.rubrique}>{t("effacer")}</h2>
      <p className={styles.texte}>{t(connecte ? "effacerCompte" : "effacerTexte")}</p>
      <div className={styles.boutons}>
        <button
          type="button"
          className={styles.bouton}
          disabled={enCours}
          onClick={() => void vider()}
        >
          {t(connecte ? "effacerBoutonCompte" : "effacerBouton")}
        </button>
      </div>
      <p className={styles.message} role="status">
        {message}
      </p>
    </>
  );
}
