"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { retenirCompte } from "@/lib/appareil/initiale";
import { viderAppareil } from "@/lib/appareil/vider";
import { envoyer } from "@/lib/compte/client";
import { useResume } from "@/lib/compte/useResume";
import { SansCompte } from "../SansCompte";
import styles from "../compte.module.css";

type Fin = { partout: boolean; vide: "non" | "oui" | "echec"; nom: string };

export function Deconnexion() {
  const t = useTranslations("MonCompte");
  const tc = useTranslations("Compte");
  const { etat, relire } = useResume();
  const [effacer, setEffacer] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState(false);
  const [fin, setFin] = useState<Fin | null>(null);
  const titre = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (fin) titre.current?.focus();
  }, [fin]);

  if (fin) {
    return (
      <>
        <h2 ref={titre} tabIndex={-1} className={styles.titreEmail}>
          {fin.nom ? t("Deconnexion.aBientotNom", { nom: fin.nom }) : t("Deconnexion.aBientot")}
        </h2>
        <p>{t(fin.partout ? "Deconnexion.finiPartout" : "Deconnexion.fini")}</p>
        {fin.vide !== "non" && (
          <p>{t(fin.vide === "oui" ? "Deconnexion.vide" : "Deconnexion.videEchec")}</p>
        )}
        <Link prefetch={false} href="/" className={styles.principal}>
          {t("Deconnexion.accueil")}
        </Link>
      </>
    );
  }
  if (etat.etape !== "pret") return <SansCompte etape={etat.etape} relire={relire} />;
  const { nom } = etat.resume;

  async function sortir(partout: boolean) {
    setEnvoi(true);
    setErreur(false);
    const r = await envoyer("/api/compte/deconnexion", partout ? { partout } : {});
    // Tant que la session n'est pas fermée, un appareil vidé se remplirait de nouveau.
    if (r.statut !== 200) {
      setEnvoi(false);
      return setErreur(true);
    }
    retenirCompte(null);
    const vide = effacer ? ((await viderAppareil()) ? "oui" : "echec") : "non";
    setFin({ partout, vide, nom });
  }

  return (
    <>
      <p>{t("Deconnexion.intro")}</p>
      <label className={styles.case}>
        <input type="checkbox" checked={effacer} onChange={(e) => setEffacer(e.target.checked)} />
        <span>
          <strong>{t("Deconnexion.effacer")}</strong>
          <small>{t("Deconnexion.effacerAide")}</small>
        </span>
      </label>
      {erreur && (
        <p className={styles.messageErreur} role="alert">
          {t("panne")}
        </p>
      )}
      <button
        type="button"
        className={styles.contourLarge}
        disabled={envoi}
        onClick={() => void sortir(false)}
      >
        {envoi ? tc("envoi") : t("Deconnexion.ici")}
      </button>
      <h2 className={styles.rubrique}>{t("Deconnexion.perdu")}</h2>
      <button
        type="button"
        className={`${styles.contour} ${styles.large}`}
        disabled={envoi}
        onClick={() => void sortir(true)}
      >
        {t("Deconnexion.partout")}
      </button>
      <p className={styles.aide}>{t("Deconnexion.partoutAide")}</p>
    </>
  );
}
