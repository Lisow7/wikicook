"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import {
  choisirTaille,
  choisirTheme,
  lirePreferences,
  TAILLES,
  THEMES,
  type Taille,
  type Theme,
} from "@/lib/appareil/apparence";
import {
  lirePersonnes,
  PERSONNES_MAX,
  PERSONNES_MIN,
  retenirPersonnes,
} from "@/lib/appareil/table";
import { choisirRaccourcis, raccourcisActifs } from "@/lib/appareil/raccourcis";
import styles from "./reglages.module.css";

function Segments<T extends string>({
  legende,
  aide,
  nom,
  choix,
  valeur,
  libelle,
  lecteur,
  changer,
}: {
  legende: string;
  aide?: string;
  nom: string;
  choix: readonly T[];
  valeur: T | null;
  libelle: (c: T) => string;
  lecteur?: (c: T) => string;
  changer: (c: T) => void;
}) {
  return (
    <fieldset className={styles.groupe}>
      <legend>{legende}</legend>
      <div className={styles.segments}>
        {choix.map((c) => (
          <label key={c}>
            <input
              type="radio"
              name={nom}
              value={c}
              checked={valeur === c}
              disabled={valeur === null}
              onChange={() => changer(c)}
            />
            <span aria-hidden={lecteur ? true : undefined}>{libelle(c)}</span>
            {lecteur && <span className={styles.lecteur}>{lecteur(c)}</span>}
          </label>
        ))}
      </div>
      {aide && <p className={styles.aide}>{aide}</p>}
    </fieldset>
  );
}

/** Thème et taille du texte (propres à l'appareil), langue, table. */
export function Reglages() {
  const t = useTranslations("Reglages");
  const locale = useLocale();
  const [theme, setTheme] = useState<Theme | null>(null);
  const [taille, setTaille] = useState<Taille | null>(null);
  const [personnes, setPersonnes] = useState<number | null>(null);
  const [raccourcis, setRaccourcis] = useState<boolean | null>(null);

  useEffect(() => {
    // Lus après l'affichage : la page est statique, identique pour tous.
    void lirePersonnes().then((n) => {
      const p = lirePreferences();
      setTheme(p.theme);
      setTaille(p.taille);
      setPersonnes(n ?? 4);
      setRaccourcis(raccourcisActifs());
    });
  }, []);

  function changerPersonnes(delta: number) {
    if (personnes === null) return;
    const n = Math.min(PERSONNES_MAX, Math.max(PERSONNES_MIN, personnes + delta));
    setPersonnes(n);
    void retenirPersonnes(n);
  }

  return (
    <>
      <h2 className={styles.rubrique}>{t("apparence")}</h2>
      <Segments
        legende={t("theme")}
        aide={t("themeAide")}
        nom="theme"
        choix={THEMES}
        valeur={theme}
        libelle={(c) => t(`themes.${c}`)}
        changer={(c) => {
          setTheme(c);
          choisirTheme(c);
        }}
      />
      <Segments
        legende={t("taille")}
        nom="taille"
        choix={TAILLES}
        valeur={taille}
        libelle={(c) => t(`tailles.${c}`)}
        lecteur={(c) => t(`taillesLecteur.${c}`)}
        changer={(c) => {
          setTaille(c);
          choisirTaille(c);
        }}
      />
      <div className={styles.ligne}>
        <span>{t("langue")}</span>
        <span className={styles.valeur}>
          {t("langueActuelle")} ·{" "}
          <Link
            href="/reglages"
            locale={locale === "fr" ? "en" : "fr"}
            hrefLang={locale === "fr" ? "en" : "fr"}
          >
            <span lang={locale === "fr" ? "en" : "fr"}>{t("autreLangue")}</span>
          </Link>
        </span>
      </div>
      <label className={styles.ligne}>
        <span>
          {t("raccourcis")}
          <span className={styles.sous}>{t("raccourcisAide")}</span>
        </span>
        <input
          type="checkbox"
          className={styles.case}
          checked={raccourcis ?? true}
          disabled={raccourcis === null}
          onChange={(e) => {
            setRaccourcis(e.target.checked);
            choisirRaccourcis(e.target.checked);
          }}
        />
      </label>

      <h2 className={styles.rubrique}>{t("maTable")}</h2>
      <div className={styles.ligne}>
        <span>
          {t("personnes")}
          <span className={styles.sous}>{t("personnesAide")}</span>
        </span>
        <span className={styles.compteur}>
          <button
            type="button"
            aria-label={t("moins")}
            disabled={personnes === null || personnes <= PERSONNES_MIN}
            onClick={() => changerPersonnes(-1)}
          >
            −
          </button>
          <output aria-live="polite">{personnes ?? "…"}</output>
          <button
            type="button"
            aria-label={t("plus")}
            disabled={personnes === null || personnes >= PERSONNES_MAX}
            onClick={() => changerPersonnes(1)}
          >
            +
          </button>
        </span>
      </div>

      <h2 className={styles.rubrique}>{t("donnees")}</h2>
      <Link prefetch={false} href="/reglages/donnees" className={styles.lien}>
        <span>{t("mesDonnees")}</span>
        <span className={styles.valeur}>
          {t("mesDonneesAide")} <span aria-hidden="true">›</span>
        </span>
      </Link>
    </>
  );
}
