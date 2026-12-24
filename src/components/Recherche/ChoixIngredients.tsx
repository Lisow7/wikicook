"use client";

import { useId, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Puce } from "@/components/Puce/Puce";
import styles from "./Recherche.module.css";
import { useSuggestions } from "./useSuggestions";

export type Choisi = { slug: string; nom: string };

/**
 * Mes ingrédients (planche J3, C1) : on en ajoute un à la fois, avec suggestions (synonymes
 * compris). Sans JavaScript, le champ « ajout » est résolu par le serveur.
 */
export function ChoixIngredients({
  action,
  initiaux,
  placardInitial,
  courants,
  inconnu,
}: {
  action: string;
  initiaux: Choisi[];
  placardInitial: boolean;
  /** Ingrédients proposés d'un geste tant que la liste est vide. */
  courants: Choisi[];
  /** Saisie envoyée que le lexique ne connaît pas. */
  inconnu?: string;
}) {
  const t = useTranslations("Avec");
  const langue = useLocale();
  const id = useId();
  const [choisis, setChoisis] = useState(initiaux);
  const [saisie, setSaisie] = useState("");
  const [placard, setPlacard] = useState(placardInitial);
  const [erreur, setErreur] = useState(inconnu ? t("inconnu", { nom: inconnu }) : "");
  const champ = useRef<HTMLInputElement>(null);
  const etat = useSuggestions(saisie, langue, "ingredient");
  const deja = new Set(choisis.map((c) => c.slug));
  const suggestions = etat.etat === "pret" ? etat.liste.filter((s) => !deja.has(s.slug)) : [];

  function ajouter(c: Choisi) {
    setChoisis((l) => (l.some((x) => x.slug === c.slug) ? l : [...l, c].slice(0, 30)));
    setSaisie("");
    setErreur("");
  }

  return (
    <form
      action={action}
      method="get"
      className={styles.barre}
      onSubmit={(e) => {
        if (choisis.length > 0 || saisie.trim().length > 1) return;
        e.preventDefault();
        setErreur(t("auMoinsUn"));
        champ.current?.focus();
      }}
    >
      {choisis.map((c) => (
        <input key={c.slug} type="hidden" name="i" value={c.slug} />
      ))}
      <label htmlFor={`${id}-ajout`} className={styles.etiquette}>
        {t("ajouter")}
      </label>
      <div className={styles.champ}>
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M12 5v14M5 12h14" />
        </svg>
        <input
          ref={champ}
          id={`${id}-ajout`}
          name="ajout"
          type="text"
          value={saisie}
          onChange={(e) => {
            setSaisie(e.target.value);
            setErreur("");
          }}
          onKeyDown={(e) => {
            const s = suggestions[0];
            if (e.key === "Enter" && s) {
              e.preventDefault();
              ajouter({ slug: s.slug, nom: s.titre });
            }
          }}
          placeholder={t("indication")}
          autoComplete="off"
          autoCapitalize="none"
          enterKeyHint="done"
          maxLength={100}
          aria-invalid={erreur ? true : undefined}
          aria-describedby={`${id}-etat ${id}-erreur`}
        />
      </div>
      <p id={`${id}-etat`} className={styles.lecteur} aria-live="polite">
        {etat.etat === "pret" && t("nbSuggestions", { n: suggestions.length })}
      </p>
      {etat.etat === "hors-ligne" && <p className={styles.message}>{t("horsLigne")}</p>}
      {suggestions.length > 0 && (
        <ul className={styles.resultats}>
          {suggestions.map((s) => (
            <li key={s.slug}>
              <button
                type="button"
                className={`${styles.resultat} ${styles.choix}`}
                onClick={() => ajouter({ slug: s.slug, nom: s.titre })}
              >
                <span className={styles.titre}>{s.titre}</span>
                {s.nomTrouve && s.nomTrouve !== s.titre && (
                  <span className={styles.sousTitre}>{t("aussi", { nom: s.nomTrouve })}</span>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {choisis.length > 0 && (
        <ul className={styles.listePuces} aria-label={t("mesIngredients")}>
          {choisis.map((c) => (
            <li key={c.slug}>
              <Puce
                retirable
                aria-label={t("retirer", { nom: c.nom })}
                onClick={() => setChoisis((l) => l.filter((x) => x.slug !== c.slug))}
              >
                {c.nom}
              </Puce>
            </li>
          ))}
        </ul>
      )}

      {choisis.length === 0 && saisie === "" && (
        <>
          <p id={`${id}-courants`} className={styles.message}>
            {t("courants")}
          </p>
          <ul className={styles.listePuces} aria-labelledby={`${id}-courants`}>
            {courants.map((c) => (
              <li key={c.slug}>
                <Puce onClick={() => ajouter(c)}>+ {c.nom}</Puce>
              </li>
            ))}
          </ul>
        </>
      )}

      <label className={styles.case}>
        <input type="checkbox" checked={placard} onChange={(e) => setPlacard(e.target.checked)} />
        <span>
          <b>{t("placard")}</b>
          <br />
          <span>{t("placardTexte")}</span>
        </span>
      </label>
      {!placard && <input type="hidden" name="placard" value="non" />}

      <p id={`${id}-erreur`} className={styles.erreur} role="alert">
        {erreur}
      </p>

      <button type="submit" className={styles.principal}>
        {t("voir")}
        <span aria-hidden="true">→</span>
      </button>
    </form>
  );
}
