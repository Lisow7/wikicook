"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";

export interface Raison {
  cle: string;
  titre: string;
  texte?: string;
}

/**
 * La feuille « …, parce que » (planche « À faire ») : toucher une raison suffit. Sans raisons
 * proposées, c'est une question à écrire. `choisir` reçoit le message complet.
 */
export function Raisons({
  titre,
  aide,
  champ,
  raisons,
  choisir,
  fermer,
}: {
  titre: string;
  aide: string;
  /** Ce qu'on écrit, quand aucune raison n'est proposée. Par défaut : une question. */
  champ?: string;
  raisons: Raison[];
  choisir: (message: string, raison?: Raison) => void;
  fermer: () => void;
}) {
  const t = useTranslations("Decider");
  const dialogue = useRef<HTMLDialogElement>(null);
  const id = useId();
  const [phrase, setPhrase] = useState("");
  const [vide, setVide] = useState(false);
  const question = raisons.length === 0;

  useEffect(() => {
    const d = dialogue.current;
    if (d && !d.open) d.showModal();
  }, []);

  return (
    <dialog
      ref={dialogue}
      className={`${styles.feuille} ${r.feuille}`}
      aria-labelledby={`${id}t`}
      onClose={fermer}
      onClick={(e) => e.target === dialogue.current && dialogue.current?.close()}
    >
      <form
        noValidate
        onSubmit={(e) => {
          e.preventDefault();
          if (!question) return;
          if (phrase.trim().length < 3) return setVide(true);
          choisir(phrase.trim());
        }}
      >
        <h2 id={`${id}t`} className={styles.titreFeuille}>
          {titre}
        </h2>
        <p className={styles.aide}>{aide}</p>
        {question ? null : (
          <ul className={r.raisons}>
            {raisons.map((x) => (
              <li key={x.cle}>
                <button
                  type="button"
                  onClick={() =>
                    choisir([`${x.titre}.`, x.texte, phrase.trim()].filter(Boolean).join(" "), x)
                  }
                >
                  <strong>{x.titre}</strong>
                  {x.texte ? <span>{x.texte}</span> : null}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className={styles.champ}>
          <label htmlFor={id}>{question ? (champ ?? t("votreQuestion")) : t("phrase")}</label>
          <textarea
            id={id}
            rows={question ? 3 : 2}
            maxLength={400}
            value={phrase}
            aria-invalid={vide}
            aria-describedby={vide ? `${id}e` : undefined}
            onChange={(e) => {
              setPhrase(e.target.value);
              setVide(false);
            }}
          />
          {vide ? (
            <p id={`${id}e`} className={styles.erreur} role="alert">
              {t(champ ? "texteVide" : "questionVide")}
            </p>
          ) : null}
        </div>
        <div className={r.boutons}>
          <button type="button" className={r.contour} onClick={() => dialogue.current?.close()}>
            {t("retour")}
          </button>
          {question ? (
            <button type="submit" className={r.plein}>
              {t("envoyer")}
            </button>
          ) : null}
        </div>
      </form>
    </dialog>
  );
}
