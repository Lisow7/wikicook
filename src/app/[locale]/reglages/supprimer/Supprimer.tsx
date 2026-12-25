"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { retenirCompte } from "@/lib/appareil/initiale";
import { viderAppareil } from "@/lib/appareil/vider";
import { envoyer } from "@/lib/compte/client";
import type { Resume } from "@/lib/compte/resume";
import { useResume } from "@/lib/compte/useResume";
import { SansCompte } from "../../compte/SansCompte";
import styles from "../../compte/compte.module.css";
import { useTelecharger } from "../donnees/useTelecharger";

type Erreur = "comprisErreur" | "panne" | "session";
type Fin = { courriel: boolean; vide: boolean };

/** Ce qui part et ce qui reste, avec les vrais nombres du compte quand la base les donne. */
function Bilan({ chiffres }: { chiffres: Resume["chiffres"] }) {
  const t = useTranslations("MonCompte.Supprimer");
  const efface = [
    t("efface1"),
    chiffres
      ? t("effaceCarnet", { favoris: chiffres.favoris, collections: chiffres.collections })
      : t("efface2"),
    chiffres?.attente ? t("effaceAttente", { n: chiffres.attente }) : t("efface3"),
  ];
  const reste = [
    chiffres?.publiees ? t("restePubliees", { n: chiffres.publiees }) : t("reste1"),
    t("reste2"),
  ];
  return (
    <>
      <h2 className={styles.rubrique}>{t("efface")}</h2>
      <ul className={styles.liste}>
        {efface.map((l) => (
          <li key={l}>
            <span aria-hidden="true">×</span>
            {l}
          </li>
        ))}
      </ul>
      <h2 className={styles.rubrique}>{t("reste")}</h2>
      <ul className={styles.liste}>
        {reste.map((l) => (
          <li key={l}>
            <span aria-hidden="true">·</span>
            {l}
          </li>
        ))}
      </ul>
      <p className={styles.aide}>{t("sauvegardes")}</p>
    </>
  );
}

export function Supprimer({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("MonCompte.Supprimer");
  const tm = useTranslations("MonCompte");
  const tc = useTranslations("Compte");
  const { etat, relire } = useResume();
  const fichier = useTelecharger(langue);
  const [vider, setVider] = useState(false);
  const [compris, setCompris] = useState(false);
  const [erreur, setErreur] = useState<Erreur | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [refus, setRefus] = useState(false);
  const [fin, setFin] = useState<Fin | null>(null);
  const titre = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (fin) titre.current?.focus();
  }, [fin]);

  async function supprimer() {
    if (!compris) return setErreur("comprisErreur");
    setEnvoi(true);
    setErreur(null);
    const { statut, courriel = false } = await envoyer("/api/compte/supprimer", {
      confirmation: true,
    });
    setEnvoi(false);
    if (statut === 200) {
      retenirCompte(null);
      setFin({ courriel, vide: vider && (await viderAppareil()) });
    } else if (statut === 409) setRefus(true);
    else setErreur(statut === 401 ? "session" : "panne");
  }

  if (fin) {
    return (
      <>
        <h2 ref={titre} tabIndex={-1} className={styles.titreEmail}>
          {t("finTitre")}
        </h2>
        <p>{t(fin.courriel ? "finCourriel" : "finMerci")}</p>
        <p className={styles.aide} role="status">
          {t(fin.vide ? "finVide" : "finAppareil")}
        </p>
        <Link prefetch={false} href="/" className={`${styles.contourLarge} ${styles.lienBouton}`}>
          {tm("Deconnexion.accueil")}
        </Link>
        {!fin.vide && (
          <button
            type="button"
            className={`${styles.contour} ${styles.large}`}
            onClick={() => void viderAppareil().then((ok) => setFin({ ...fin, vide: ok }))}
          >
            {t("vider")}
          </button>
        )}
      </>
    );
  }
  if (etat.etape !== "pret") return <SansCompte etape={etat.etape} relire={relire} />;

  const telecharger = (
    <>
      <button
        type="button"
        className={`${styles.contour} ${styles.large}`}
        disabled={fichier.enCours}
        onClick={() => void fichier.telecharger("lisible")}
      >
        {t("avant")}
      </button>
      <p className={styles.messageOk} role="status">
        {fichier.message}
      </p>
    </>
  );

  if (etat.resume.seulAdmin || refus) {
    return (
      <>
        <div className={styles.apercu}>
          <p>
            <strong>{t("adminTitre")}</strong>
          </p>
          <p>{t("admin")}</p>
        </div>
        {telecharger}
        <Link
          prefetch={false}
          href="/compte"
          className={`${styles.contourLarge} ${styles.lienBouton}`}
        >
          {t("retourCompte")}
        </Link>
      </>
    );
  }

  return (
    <>
      <Bilan chiffres={etat.resume.chiffres} />
      {telecharger}
      <label className={styles.case}>
        <input type="checkbox" checked={vider} onChange={(e) => setVider(e.target.checked)} />
        <span>{t("vider")}</span>
      </label>
      <label className={`${styles.case} ${styles.caseSuite}`}>
        <input
          type="checkbox"
          checked={compris}
          onChange={(e) => {
            setCompris(e.target.checked);
            setErreur(null);
          }}
          aria-invalid={erreur === "comprisErreur"}
        />
        <strong>{t("compris")}</strong>
      </label>
      {erreur && (
        <p className={styles.messageErreur} role="alert">
          {t(erreur)}
          {erreur === "session" && (
            <>
              {" "}
              <Link prefetch={false} href="/connexion">
                {tm("seConnecter")}
              </Link>
            </>
          )}
        </p>
      )}
      <button
        type="button"
        className={`${styles.danger} ${styles.large}`}
        onClick={() => void supprimer()}
        disabled={envoi}
      >
        {envoi ? tc("envoi") : t("bouton")}
      </button>
    </>
  );
}
