"use client";

import { useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { voixAffichees, type DemandeAffichee } from "@/lib/domain/demandes";
import { useDemandes, type Raison } from "./useDemandes";
import styles from "./Demander.module.css";

/**
 * Recherche sans résultat, pour un plat déjà à l'ardoise : on le dit, et « Je la veux aussi » donne
 * sa voix sans quitter la page.
 */
export function DemandeTrouvee({
  q,
  demande,
  langue,
  cleSite,
}: {
  q: string;
  demande: DemandeAffichee;
  langue: "fr" | "en";
  cleSite: string;
}) {
  const t = useTranslations("Ardoise");
  const { carnet, maintenant, zone, voter } = useDemandes(cleSite, langue);
  const [echec, setEchec] = useState<Raison | null>(null);
  const n = voixAffichees(demande, carnet, maintenant);
  const { nom, pays } = demande;
  const gras = (morceaux: ReactNode) => <strong>{morceaux}</strong>;
  const ardoise = (
    <Link prefetch={false} href="/ardoise" className={styles.plein}>
      {t("voirArdoise")}
    </Link>
  );

  if (demande.statut === "writing")
    return (
      <>
        <h2>{t("recherche.bientot", { q })}</h2>
        <p>{t.rich("recherche.ecrite", { nom, b: gras })}</p>
        {ardoise}
      </>
    );
  return (
    <>
      <div role="status">
        {carnet.voix[demande.id]?.moi ? (
          <>
            <h2>{t("recherche.comptee")}</h2>
            <p>{t("recherche.veulent", { n, nom })}</p>
            {ardoise}
          </>
        ) : (
          <>
            <h2>{t("recherche.bientot", { q })}</h2>
            <p className={styles.compte}>
              <b>{n}</b>
              <span>
                {pays
                  ? t.rich("recherche.demandentPays", { n, nom, pays, b: gras })
                  : t.rich("recherche.demandent", { n, nom, b: gras })}
              </span>
            </p>
          </>
        )}
      </div>
      {carnet.voix[demande.id]?.moi ? null : (
        <>
          <button
            type="button"
            className={styles.go}
            onClick={() => {
              setEchec(null);
              void voter(demande.id, true, n).then(setEchec);
            }}
          >
            {t("recherche.jeLaVeuxAussi")}
          </button>
          <Link
            prefetch={false}
            href={{ pathname: "/ardoise", query: { plat: q } }}
            className={styles.lien}
          >
            {t("recherche.pasCePlat")}
          </Link>
        </>
      )}
      {echec ? (
        <p role="alert" className={styles.erreur}>
          {t(`echecs.${echec}`)}
        </p>
      ) : null}
      <div ref={zone} />
    </>
  );
}
