"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useTurnstile } from "@/lib/contribuer/useTurnstile";
import { MOTIFS_NOTE, type MotifNote } from "@/lib/domain/note";
import styles from "./noter.module.css";

/**
 * Étoiles de fin de recette (CA3.6, planche J5 E3). Sans compte : la session anonyme est créée
 * au premier envoi (anti-robot chargé seulement après le choix d'une étoile). Jamais de
 * « l'avez-vous testée ? » : on note ce qu'on vient de cuisiner.
 */
interface Props {
  fiche: string;
  langue: "fr" | "en";
  cleSite: string;
  signaler: string;
}

type Etat = "saisie" | "envoi" | "fini" | "plusTard";

const cle = (fiche: string) => `wk-note:${fiche}`;

function Etoile({ pleine }: { pleine: boolean }) {
  return (
    <svg aria-hidden="true" width="40" height="40" viewBox="0 0 24 24">
      <path
        d="m12 2.8 2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9L12 2.8z"
        fill={pleine ? "var(--safran)" : "none"}
        stroke="var(--encre)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function NoterRecette({ fiche, langue, cleSite, signaler }: Props) {
  const t = useTranslations("Noter");
  const [etoiles, setEtoiles] = useState(0);
  const [motifs, setMotifs] = useState<MotifNote[]>([]);
  const [etat, setEtat] = useState<Etat>("saisie");
  const [erreur, setErreur] = useState("");
  const { zone, obtenir, renouveler } = useTurnstile(
    etoiles > 0 && etat !== "fini",
    cleSite,
    langue,
  );

  // Déjà noté sur cet appareil : la note revient, modifiable.
  useEffect(() => {
    try {
      const lu = JSON.parse(localStorage.getItem(cle(fiche)) ?? "null") as {
        etoiles?: number;
        motifs?: MotifNote[];
      } | null;
      if (lu?.etoiles && lu.etoiles >= 1 && lu.etoiles <= 5) {
        // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture de l'appareil
        setEtoiles(lu.etoiles);
        setMotifs((lu.motifs ?? []).filter((m) => MOTIFS_NOTE.includes(m)));
      }
    } catch {
      // Rien de gardé : on part de zéro.
    }
  }, [fiche]);

  async function envoyer(e: FormEvent) {
    e.preventDefault();
    if (etat === "envoi") return;
    if (etoiles < 1) return setErreur(t("choisirEtoiles"));
    setEtat("envoi");
    setErreur("");
    const jeton = await obtenir();
    let statut = 0;
    let code = "";
    try {
      const r = await fetch("/api/noter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ fiche, etoiles, motifs, jeton }),
      });
      statut = r.status;
      code = ((await r.json().catch(() => ({}))) as { erreur?: string }).erreur ?? "";
    } catch {
      statut = 0;
    }
    renouveler();
    if (statut === 200) {
      try {
        localStorage.setItem(cle(fiche), JSON.stringify({ etoiles, motifs }));
      } catch {
        // Stockage plein ou interdit : la note est quand même enregistrée.
      }
      setEtat("fini");
      return;
    }
    setEtat("saisie");
    const connue = code === "trop" || code === "robot" || code === "suspendu";
    setErreur(t(connue ? code : "indisponible"));
  }

  if (etat === "plusTard") return null;
  if (etat === "fini") {
    return (
      <div className={styles.noter} role="status">
        <p className={styles.titre}>{t("merci")}</p>
        <p className={styles.aide}>{t("merciTexte")}</p>
      </div>
    );
  }

  return (
    <form className={styles.noter} onSubmit={(e) => void envoyer(e)} noValidate>
      <fieldset className={styles.etoiles}>
        <legend className={styles.titre}>{t("titre")}</legend>
        <div className={styles.rang}>
          {[1, 2, 3, 4, 5].map((n) => (
            <label key={n}>
              <input
                type="radio"
                name="etoiles"
                value={n}
                checked={etoiles === n}
                onChange={() => {
                  setEtoiles(n);
                  setErreur("");
                }}
              />
              <span className={styles.cache}>{t("etoile", { n })}</span>
              <Etoile pleine={n <= etoiles} />
            </label>
          ))}
        </div>
      </fieldset>
      <p className={styles.aide} aria-live="polite">
        {etoiles > 0 ? t("choisie", { n: etoiles, niveau: t(`niveaux.${etoiles}`) }) : "\u00a0"}
      </p>
      {etoiles > 0 ? (
        <fieldset className={styles.motifs}>
          <legend>
            {t("compte")} <small>{t("facultatif")}</small>
          </legend>
          <div className={styles.puces}>
            {MOTIFS_NOTE.map((m) => (
              <label key={m} data-actif={motifs.includes(m) || undefined}>
                <input
                  type="checkbox"
                  checked={motifs.includes(m)}
                  onChange={(e) =>
                    setMotifs((x) => (e.target.checked ? [...x, m] : x.filter((y) => y !== m)))
                  }
                />
                {t(`motifs.${m}`)}
              </label>
            ))}
          </div>
          {motifs.includes("quantites") ? (
            <p className={styles.aide}>
              {t("quantitesSignaler")} <a href={signaler}>{t("signaler")}</a>
            </p>
          ) : null}
        </fieldset>
      ) : null}
      {erreur ? (
        <p className={styles.erreur} role="alert">
          {erreur}
        </p>
      ) : null}
      <div ref={zone} className={styles.turnstile} aria-label={t("antiRobot")} />
      <button
        type="submit"
        className={styles.envoyer}
        disabled={etat === "envoi"}
        aria-busy={etat === "envoi"}
      >
        {etat === "envoi" ? t("envoi") : t("envoyer")}
      </button>
      <button type="button" className={styles.plusTard} onClick={() => setEtat("plusTard")}>
        {t("plusTard")}
      </button>
    </form>
  );
}
