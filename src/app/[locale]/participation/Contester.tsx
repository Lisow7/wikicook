"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { envoyer } from "@/lib/compte/client";
import styles from "./participation.module.css";

/** Un refus, ou une décision de l'administrateur : ce que la personne a répondu, ou le droit de répondre (une fois, pendant 6 mois). */
export interface Recours {
  id: string;
  texte: string | null;
  contestable: boolean;
}

type Erreur = "contesterVide" | "contesterFini" | "contesterTrop" | "contesterPanne";

export function Contester({
  genre,
  recours,
  libelle,
  ouvert = true,
}: {
  genre: "proposition" | "signalement" | "mesure";
  recours: Recours;
  /** À la place de « Contester », quand un bouton a déjà dit ce mot. */
  libelle?: string;
  /** Replié : le formulaire attend un bouton, mais une contestation envoyée se montre. */
  ouvert?: boolean;
}) {
  const t = useTranslations("Participation");
  const id = useId();
  const [texte, setTexte] = useState("");
  const [erreur, setErreur] = useState<Erreur | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [envoyee, setEnvoyee] = useState<string | null>(null);
  const confirmation = useRef<HTMLParagraphElement>(null);

  // Le formulaire disparaît : la lecture reprend à la confirmation.
  useEffect(() => {
    if (envoyee) confirmation.current?.focus();
  }, [envoyee]);

  const contestation = envoyee ?? recours.texte;
  if (contestation) {
    return (
      <>
        {envoyee ? (
          <p ref={confirmation} className={styles.envoyee} role="status" tabIndex={-1}>
            {t("contesterEnvoye")}
          </p>
        ) : null}
        <p className={styles.reponse} data-statut="contestee">
          <span className={styles.qui}>{t("votreContestation")}</span>
          {contestation}
        </p>
      </>
    );
  }
  if (!recours.contestable || !ouvert) return null;

  async function contester() {
    const propre = texte.trim();
    if (propre.length < 3) return setErreur("contesterVide");
    setErreur(null);
    setEnvoi(true);
    const { statut } = await envoyer("/api/participation/contester", {
      genre,
      id: recours.id,
      texte: propre,
    });
    setEnvoi(false);
    if (statut === 200) return setEnvoyee(propre);
    setErreur(
      statut === 404 ? "contesterFini" : statut === 429 ? "contesterTrop" : "contesterPanne",
    );
  }

  return (
    <form
      noValidate
      className={styles.contester}
      onSubmit={(e) => {
        e.preventDefault();
        if (!envoi) void contester();
      }}
    >
      <label htmlFor={id}>{libelle ?? t("contester")}</label>
      <textarea
        id={id}
        rows={2}
        maxLength={1000}
        placeholder={t("contesterExemple")}
        value={texte}
        aria-invalid={erreur === "contesterVide"}
        aria-describedby={erreur ? `${id}e` : undefined}
        onChange={(e) => {
          setTexte(e.target.value);
          setErreur(null);
        }}
      />
      {erreur ? (
        <p id={`${id}e`} className={styles.erreur} role="alert">
          {t(erreur)}
        </p>
      ) : null}
      <button type="submit" className={styles.contour} aria-disabled={envoi}>
        {t("contesterEnvoyer")}
      </button>
    </form>
  );
}
