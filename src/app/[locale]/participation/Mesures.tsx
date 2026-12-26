"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { envoyer } from "@/lib/compte/client";
import {
  enToutesLettres,
  finEnClair,
  motifEnClair,
  rangerMesures,
  type MaMesure,
  type MotifRetrait,
  type MotifSuspension,
} from "@/lib/domain/gestion";
import { Contester } from "./Contester";
import styles from "./participation.module.css";

/**
 * Les décisions de l'administrateur qui concernent la personne (planche « Garder la main ») : la
 * suspension en cours et ce qui n'est pas encore lu, puis les décisions passées, repliées.
 */
export function Mesures({
  mesures,
  maintenant,
  langue,
}: {
  mesures: readonly MaMesure[];
  /** L'heure de lecture : une suspension finie passe avec les décisions passées. */
  maintenant: number;
  langue: "fr" | "en";
}) {
  const t = useTranslations("Participation");
  const [lues, setLues] = useState<ReadonlySet<string>>(new Set());
  const passe = useRef<HTMLElement>(null);
  const { enHaut, passees } = rangerMesures(
    mesures.map((m) => (lues.has(m.id) ? { ...m, lue: true } : m)),
    new Date(maintenant),
  );

  // Le cadre lu se range plus bas : le clavier le suit.
  useEffect(() => {
    if (lues.size > 0) passe.current?.focus();
  }, [lues]);

  if (mesures.length === 0) return null;
  return (
    <div className={styles.decisions}>
      {enHaut.map((m) => (
        <Mesure
          key={m.id}
          mesure={m}
          langue={langue}
          lire={
            m.genre === "suspension"
              ? undefined
              : async () => {
                  const { statut } = await envoyer("/api/participation/lue", { id: m.id });
                  if (statut === 200) setLues((l) => new Set(l).add(m.id));
                  return statut === 200;
                }
          }
        />
      ))}
      {passees.length > 0 ? (
        <details className={styles.passees}>
          <summary ref={passe}>{t("mesures.passees", { n: passees.length })}</summary>
          {passees.map((m) => (
            <Mesure key={m.id} mesure={m} langue={langue} passee />
          ))}
        </details>
      ) : null}
    </div>
  );
}

function Mesure({
  mesure: m,
  langue,
  passee = false,
  lire,
}: {
  mesure: MaMesure;
  langue: "fr" | "en";
  passee?: boolean;
  lire?: () => Promise<boolean>;
}) {
  const t = useTranslations("Participation");
  const tm = useTranslations("Motifs");
  const [ouvert, setOuvert] = useState(false);
  const [panne, setPanne] = useState(false);
  const date = (iso: string) => enToutesLettres(new Date(iso), langue);
  const titre = m.titre ?? "";
  const numero = m.numero ?? 1;
  const grave = m.genre === "suspension" && !passee;

  const nom =
    m.genre === "suspension"
      ? passee
        ? t("mesures.suspensionPassee")
        : m.fin
          ? t("mesures.suspension", { fin: finEnClair(new Date(m.fin), langue) })
          : t("mesures.suspensionSansFin")
      : t(`mesures.${m.genre}`, { titre, numero });
  const motif =
    m.genre === "suspension" && m.motif
      ? motifEnClair(m.motif as MotifSuspension, langue)
      : (m.genre === "hidden" || m.genre === "withdrawn") && m.motif
        ? tm(m.motif as MotifRetrait)
        : null;
  const contestee = m.contestation !== null;

  return (
    <section className={styles.mesure} data-grave={grave || undefined}>
      <h2>{nom}</h2>
      {passee ? (
        <p className={styles.quand}>
          {m.levee_le
            ? t("mesures.levee", { date: date(m.levee_le) })
            : m.genre === "suspension" && m.fin
              ? t("mesures.finie", { date: date(m.fin) })
              : date(m.le)}
        </p>
      ) : null}
      {m.message ? <p>{m.message}</p> : null}
      {m.genre === "rename" ? <p>{t("mesures.renameTexte")}</p> : null}
      {motif ? <p>{t("mesures.motif", { motif })}</p> : null}
      {grave ? <p>{t("mesures.reste")}</p> : null}
      {!contestee && (lire || m.contestable) ? (
        <div className={styles.boutons}>
          {lire ? (
            <button
              type="button"
              className={styles.plein}
              onClick={() => {
                setPanne(false);
                void lire().then((ok) => setPanne(!ok));
              }}
            >
              {t("mesures.compris")}
            </button>
          ) : null}
          {m.contestable && !ouvert ? (
            <button
              type="button"
              className={grave ? styles.plein : styles.contour}
              onClick={() => setOuvert(true)}
            >
              {t(m.genre === "warning" ? "mesures.repondre" : "contester")}
            </button>
          ) : null}
        </div>
      ) : null}
      {panne ? (
        <p className={styles.erreur} role="alert">
          {t("mesures.panne")}
        </p>
      ) : null}
      <Contester
        genre="mesure"
        ouvert={ouvert}
        libelle={t(m.genre === "warning" ? "mesures.votreReponse" : "mesures.pourquoi")}
        recours={{ id: m.id, texte: m.contestation, contestable: m.contestable }}
      />
      {m.reponse ? (
        <p className={styles.reponse}>
          <span className={styles.qui}>{t("reponse")}</span>
          {m.reponse}
        </p>
      ) : null}
      {m.contestable && !passee ? (
        <p className={styles.quand}>
          {t("mesures.jusquAu", { date: date(m.contestable_jusqu_au) })}
        </p>
      ) : null}
    </section>
  );
}
