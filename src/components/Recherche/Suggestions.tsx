"use client";

import { useLocale, useTranslations } from "next-intl";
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
 * Les suggestions sous un champ de recherche : liste de liens, annoncée aux lecteurs d'écran.
 * Partagées par la page de recherche et par la barre des grands écrans, qui les charge à la demande.
 */
export function Suggestions({
  saisie,
  action,
  classe,
}: {
  saisie: string;
  action: string;
  classe?: string;
}) {
  const t = useTranslations("Recherche");
  const etat = useSuggestions(saisie, useLocale());
  const liste = etat.etat === "pret" ? etat.liste : [];
  const premier = liste[0];
  const nomReconnu = premier ? autreNom(premier) : null;
  const message =
    etat.etat === "hors-ligne"
      ? t("horsLigneCourt")
      : etat.etat === "erreur"
        ? t("erreurCourt")
        : null;

  return (
    <>
      <p className={styles.lecteur} aria-live="polite">
        {etat.etat === "pret" && t("nbSuggestions", { n: liste.length })}
      </p>
      {message && (
        <div className={classe}>
          <p className={styles.message}>{message}</p>
        </div>
      )}
      {liste.length > 0 && (
        <div className={classe}>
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
    </>
  );
}
