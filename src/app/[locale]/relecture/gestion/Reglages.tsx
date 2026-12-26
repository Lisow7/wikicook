"use client";

import { useId, useState } from "react";
import { useTranslations } from "next-intl";
import { estPageSimple, PAGES_SIMPLES } from "@/i18n/pages";
import { ANNONCE_MAX, ETATS, type EtatContributions } from "@/lib/domain/gestion";
import styles from "../../modifier/[region]/[slug]/editeur.module.css";
import r from "../a-faire.module.css";
import { geste, Titre, useGestion } from "./outils";
import type { Resume } from "./types";

/** Qui peut écrire, et l'annonce en haut du site (planche « Garder la main »). */

export function Contributions({ resume }: { resume: Resume }) {
  const t = useTranslations("Gestion");
  const { decisions } = useGestion();
  const [choisi, setChoisi] = useState<EtatContributions | null>(null);
  // Le choix reste coché tant qu'il n'est pas enregistré ; annulé ou raté, l'ancien revient.
  const etat =
    choisi && decisions.caches.has(`contributions:${choisi}`) ? choisi : resume.contributions;

  return (
    <>
      <Titre>{t("quiEcrit")}</Titre>
      <fieldset className={r.points}>
        <legend className={styles.cache}>{t("menu.contributions")}</legend>
        {ETATS.map((e) => (
          <label key={e}>
            <input
              type="radio"
              name="contributions"
              checked={etat === e}
              onChange={() => {
                setChoisi(e);
                decisions.decider({
                  id: `contributions:${e}`,
                  texte: t("etatChange", { etat: t(`etats.${e}.titre`).toLowerCase() }),
                  envoyer: geste({ action: "contributions", etat: e }),
                });
              }}
            />
            <span>
              <strong>{t(`etats.${e}.titre`)}</strong>
              <br />
              {t(`etats.${e}.texte`)}
            </span>
          </label>
        ))}
      </fieldset>
      <p className={styles.aide}>{t("immediat")}</p>
    </>
  );
}

const JOUR = 86_400_000;
/** « 2027-03-01 », dans l'heure de l'appareil. */
const enChamp = (d: Date) =>
  new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

export function Annonce({ resume }: { resume: Resume }) {
  const t = useTranslations("Gestion.annonce");
  const { decisions } = useGestion();
  const id = useId();
  const a = resume.annonce;
  const [maintenant] = useState(() => Date.now());
  const [fr, setFr] = useState(a?.fr ?? "");
  const [en, setEn] = useState(a?.en ?? "");
  const [lien, setLien] = useState(a?.lien ?? "");
  const [fin, setFin] = useState(enChamp(new Date(a?.fin ?? maintenant + 7 * JOUR)));
  const [erreur, setErreur] = useState<"texte" | "lien" | "fin" | null>(null);

  function afficher() {
    const jusque = new Date(`${fin}T23:59:00`).getTime();
    if (fr.trim().length < 3 || en.trim().length < 3) return setErreur("texte");
    if (lien.trim() && !estPageSimple(lien.trim())) return setErreur("lien");
    if (!(jusque > Date.now() && jusque < Date.now() + 366 * JOUR)) return setErreur("fin");
    setErreur(null);
    decisions.decider({
      id: "annonce",
      texte: t("affichee"),
      envoyer: geste({
        action: "annonce",
        fr: fr.trim(),
        en: en.trim(),
        lien: lien.trim() || null,
        fin: new Date(jusque).toISOString(),
      }),
    });
  }

  const champ = (cle: "fr" | "en", valeur: string, changer: (v: string) => void) => (
    <div className={styles.champ}>
      <label htmlFor={id + cle}>{t(cle)}</label>
      <textarea
        id={id + cle}
        lang={cle}
        rows={2}
        maxLength={ANNONCE_MAX}
        value={valeur}
        aria-invalid={erreur === "texte" && valeur.trim().length < 3}
        aria-describedby={erreur === "texte" ? `${id}e` : undefined}
        onChange={(e) => changer(e.target.value)}
      />
    </div>
  );

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        afficher();
      }}
    >
      <Titre>{t("titre")}</Titre>
      {champ("fr", fr, setFr)}
      {champ("en", en, setEn)}
      <div className={styles.champ}>
        <label htmlFor={`${id}l`}>{t("lien")}</label>
        <input
          id={`${id}l`}
          list={`${id}p`}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          value={lien}
          aria-invalid={erreur === "lien"}
          aria-describedby={erreur === "lien" ? `${id}e` : `${id}a`}
          onChange={(e) => setLien(e.target.value)}
        />
        <datalist id={`${id}p`}>
          {PAGES_SIMPLES.map((p) => (
            <option key={p} value={p} />
          ))}
        </datalist>
        <small id={`${id}a`}>{t("lienAide")}</small>
      </div>
      <div className={styles.champ}>
        <label htmlFor={`${id}f`}>{t("fin")}</label>
        <input
          id={`${id}f`}
          type="date"
          min={enChamp(new Date(maintenant))}
          max={enChamp(new Date(maintenant + 365 * JOUR))}
          value={fin}
          aria-invalid={erreur === "fin"}
          aria-describedby={erreur === "fin" ? `${id}e` : undefined}
          onChange={(e) => setFin(e.target.value)}
        />
      </div>
      {erreur ? (
        <p id={`${id}e`} className={styles.erreur} role="alert">
          {t(`erreurs.${erreur}`)}
        </p>
      ) : null}
      <div className={r.boutons}>
        {a ? (
          <button
            type="button"
            className={r.contour}
            onClick={() =>
              decisions.decider({
                id: "annonce",
                texte: t("enlevee"),
                envoyer: geste({ action: "annonce-enlever" }),
              })
            }
          >
            {t("enlever")}
          </button>
        ) : null}
        <button type="submit" className={r.plein}>
          {t(a ? "maj" : "afficher")}
        </button>
      </div>
    </form>
  );
}
