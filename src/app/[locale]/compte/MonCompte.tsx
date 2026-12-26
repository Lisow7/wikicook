"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { nomFournisseur } from "@/lib/compte/client";
import { lireAnnonce, type Annonce } from "@/lib/compte/resume";
import { useResume } from "@/lib/compte/useResume";
import reglages from "../reglages/reglages.module.css";
import { NomChange } from "./NomChange";
import { SansCompte } from "./SansCompte";
import styles from "./mon-compte.module.css";

type Destination =
  | "/compte/nom"
  | "/compte/adresse"
  | "/compte/connexions"
  | "/compte/deconnexion"
  | "/participation"
  | "/reglages"
  | "/reglages/emails"
  | "/reglages/donnees"
  | "/reglages/supprimer";

function Ligne({
  vers,
  nom,
  valeur,
  danger,
}: {
  vers: Destination;
  nom: string;
  valeur?: string;
  danger?: boolean;
}) {
  return (
    <Link prefetch={false} href={vers} className={reglages.lien}>
      <span className={danger ? `${styles.nom} ${reglages.danger}` : styles.nom}>{nom}</span>
      <span className={`${reglages.valeur} ${styles.valeur}`}>
        {valeur}
        <span aria-hidden="true">{"\u00a0"}›</span>
      </span>
    </Link>
  );
}

/** L'assiette safran, les chiffres et toutes les portes du compte, sans rien de caché. */
export function MonCompte({ langue, table }: { langue: "fr" | "en"; table: ReactNode }) {
  const t = useTranslations("MonCompte");
  const tp = useTranslations("Participation");
  const te = useTranslations("Emails");
  const td = useTranslations("Donnees");
  const { etat, relire } = useResume();
  const [annonce, setAnnonce] = useState<Annonce | null>(null);

  useEffect(() => {
    // Lu après l'affichage : le mot n'existe que dans cette visite.
    void Promise.resolve().then(() => {
      const mot = lireAnnonce();
      if (mot) setAnnonce(mot);
    });
  }, []);

  if (etat.etape !== "pret") return <SansCompte etape={etat.etape} relire={relire} />;

  const { resume } = etat;
  const { chiffres } = resume;
  const depuis = new Intl.DateTimeFormat(langue === "fr" ? "fr-FR" : "en-GB", {
    month: "long",
    year: "numeric",
  }).format(new Date(resume.creeLe));

  return (
    <>
      <p className={styles.annonce} role="status">
        {annonce && t(`annonces.${annonce}`)}
      </p>
      {resume.renomme && (
        <NomChange
          key={resume.nom}
          mesure={resume.renomme}
          nom={resume.nom}
          relire={relire}
          fini={() => {
            setAnnonce("nom");
            relire();
          }}
        />
      )}
      <div className={styles.colonnes}>
        <div>
          <div className={styles.identite}>
            <span className={styles.assiette} aria-hidden="true">
              {([...resume.nom][0] ?? "").toLocaleUpperCase()}
            </span>
            <div>
              <h2>{resume.nom}</h2>
              <p>{t("membreDepuis", { date: depuis })}</p>
            </div>
          </div>
          {chiffres && (
            <ul className={styles.chiffres}>
              {(
                [
                  ["favoris", "favoris"],
                  ["collections", "collections"],
                  ["cuisines", "cuisine"],
                ] as const
              ).map(([cle, onglet]) => (
                <li key={cle}>
                  <Link prefetch={false} href={{ pathname: "/carnet", query: { onglet } }}>
                    <b>{chiffres[cle]}</b> {t(cle, { n: chiffres[cle] })}
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <h2 className={reglages.rubrique}>{t("moi")}</h2>
          <Ligne vers="/compte/nom" nom={t("nom")} valeur={resume.nom} />
          <Ligne vers="/compte/adresse" nom={t("adresse")} valeur={resume.email ?? ""} />
          <Ligne
            vers="/compte/connexions"
            nom={t("connexions")}
            valeur={
              resume.connexions.map((c) => nomFournisseur(c.fournisseur)).join(", ") || t("parCode")
            }
          />
          <Ligne
            vers="/participation"
            nom={tp("titre")}
            valeur={
              chiffres ? t("participation", { n: chiffres.publiees + chiffres.attente }) : undefined
            }
          />
          <h2 className={reglages.rubrique}>{t("mesChoix")}</h2>
          {table}
          <Ligne
            vers="/reglages/emails"
            nom={te("titre")}
            valeur={t("emails", { n: resume.emails })}
          />
          <Ligne vers="/reglages" nom={t("apparence")} />
        </div>
        <div>
          <h2 className={reglages.rubrique}>{t("depart")}</h2>
          <Ligne vers="/reglages/donnees" nom={td("titre")} valeur={t("donnees")} />
          <Ligne vers="/compte/deconnexion" nom={t("deconnecter")} />
          <Ligne vers="/reglages/supprimer" nom={t("supprimer")} danger />
        </div>
      </div>
    </>
  );
}
