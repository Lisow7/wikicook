"use client";

import { useEffect, useState, type ReactNode } from "react";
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
import { choisirRaccourcis, raccourcisActifs } from "@/lib/appareil/raccourcis";
import { Segments } from "./Segments";
import styles from "./reglages.module.css";

/** Thème et taille du texte (propres à l'appareil), langue, puis `table` (la ligne « Ma table »). */
export function Reglages({ table }: { table: ReactNode }) {
  const t = useTranslations("Reglages");
  const locale = useLocale();
  const [theme, setTheme] = useState<Theme | null>(null);
  const [taille, setTaille] = useState<Taille | null>(null);
  const [raccourcis, setRaccourcis] = useState<boolean | null>(null);

  useEffect(() => {
    // Lus après l'affichage : la page est statique, identique pour tous.
    void Promise.resolve().then(() => {
      const p = lirePreferences();
      setTheme(p.theme);
      setTaille(p.taille);
      setRaccourcis(raccourcisActifs());
    });
  }, []);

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
      <label className={`${styles.ligne} ${styles.clavier}`}>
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

      <h2 className={styles.rubrique}>{t("moi")}</h2>
      {table}
      <Link prefetch={false} href="/reglages/donnees" className={styles.lien}>
        <span>{t("mesDonnees")}</span>
        <span className={styles.valeur}>
          {t("mesDonneesAide")} <span aria-hidden="true">›</span>
        </span>
      </Link>
    </>
  );
}
