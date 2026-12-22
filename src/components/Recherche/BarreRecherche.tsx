"use client";

import { useId, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { retenirRecent } from "@/lib/appareil/recents";
import styles from "./Recherche.module.css";
import { useSuggestions, type Suggestion } from "./useSuggestions";

const normal = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/** Le nom reconnu, s'il n'est pas le titre lui-même : « cilantro » = coriandre (planche J3, A2). */
export function autreNom(s: Pick<Suggestion, "titre" | "nomTrouve">): string | null {
  if (!s.nomTrouve) return null;
  const n = normal(s.nomTrouve);
  return n && !normal(s.titre).includes(n) ? s.nomTrouve : null;
}

/**
 * La barre unique (CA4.1). Sans JavaScript, c'est un simple formulaire ; avec, elle propose
 * 3 à 5 résultats pendant la frappe (liste de liens, annoncée aux lecteurs d'écran).
 */
export function BarreRecherche({
  action,
  valeurInitiale = "",
  autoFocus = false,
}: {
  action: string;
  valeurInitiale?: string;
  autoFocus?: boolean;
}) {
  const t = useTranslations("Recherche");
  const langue = useLocale();
  const id = useId();
  const [saisie, setSaisie] = useState(valeurInitiale);
  const [ouverte, setOuverte] = useState(false);
  const etat = useSuggestions(ouverte ? saisie : "", langue);

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    const formulaire = e.currentTarget;
    e.preventDefault();
    if (saisie.trim().length < 2) return;
    await retenirRecent(saisie);
    formulaire.submit();
  }

  const liste = etat.etat === "pret" ? etat.liste : [];
  const premier = liste[0];
  const nomReconnu = premier ? autreNom(premier) : null;

  return (
    <div className={styles.barre}>
      <form role="search" action={action} method="get" onSubmit={(e) => void envoyer(e)}>
        <label htmlFor={`${id}-q`} className={styles.lecteur}>
          {t("libelle")}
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
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-4-4" />
          </svg>
          <input
            id={`${id}-q`}
            name="q"
            type="search"
            value={saisie}
            onChange={(e) => {
              setSaisie(e.target.value);
              setOuverte(true);
            }}
            placeholder={t("indication")}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="search"
            maxLength={100}
            autoFocus={autoFocus}
            aria-describedby={`${id}-etat`}
          />
          {saisie && (
            <button
              type="button"
              className={styles.effacer}
              aria-label={t("effacer")}
              onClick={() => {
                setSaisie("");
                setOuverte(false);
              }}
            >
              ×
            </button>
          )}
        </div>
      </form>

      <p id={`${id}-etat`} className={styles.lecteur} aria-live="polite">
        {etat.etat === "pret" && t("nbSuggestions", { n: liste.length })}
      </p>

      {etat.etat === "hors-ligne" && <p className={styles.message}>{t("horsLigneCourt")}</p>}
      {etat.etat === "erreur" && <p className={styles.message}>{t("erreurCourt")}</p>}
      {etat.etat === "pret" && liste.length > 0 && (
        <div className={styles.suggestions}>
          {nomReconnu && premier && (
            <p className={styles.reconnu}>
              {t("reconnu", { nom: nomReconnu, titre: premier.titre })}
            </p>
          )}
          <ul className={styles.resultats}>
            {liste.map((s) => (
              <li key={`${s.genre}-${s.slug}`}>
                <a href={s.href} className={styles.resultat}>
                  <span className={styles.genre} data-genre={s.genre}>
                    {t(`genre.${s.genre}`)}
                  </span>
                  <span className={styles.titre}>{s.titre}</span>
                  {s.sousTitre && <span className={styles.sousTitre}>{s.sousTitre}</span>}
                </a>
              </li>
            ))}
          </ul>
          <a className={styles.tout} href={`${action}?q=${encodeURIComponent(saisie.trim())}`}>
            {t("voirTout")}
          </a>
        </div>
      )}
    </div>
  );
}
