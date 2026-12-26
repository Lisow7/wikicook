"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { choisirAEviter, lireAEviter, type AEviter } from "@/lib/appareil/eviter";
import {
  lirePersonnes,
  PERSONNES_MAX,
  PERSONNES_MIN,
  retenirPersonnes,
} from "@/lib/appareil/table";
import type { Allergene } from "@/lib/domain/etiquettes";
import reglages from "../reglages/reglages.module.css";
import styles from "./maTable.module.css";

const CHOIX = ["tout", "vegetarien", "vegan"] as const;

/**
 * Tout est retenu sur l'appareil à chaque geste. Une étiquette cochée devient rouge par
 * `data-pas-pour` (styles/table.css), comme dans le reste du site.
 */
export function MaTable({
  allergenes,
}: {
  allergenes: { cle: Allergene; etiquette: ReactNode }[];
}) {
  const t = useTranslations("MaTable");
  const tr = useTranslations("Reglages");
  // Lus après l'affichage : la page est statique, identique pour tous.
  const [table, setTable] = useState<AEviter | null>(null);
  const [personnes, setPersonnes] = useState<number | null>(null);
  const [refus, setRefus] = useState(false);

  useEffect(() => {
    void lirePersonnes().then((n) => {
      setPersonnes(n ?? 4);
      setTable(lireAEviter(allergenes.map((a) => a.cle)));
    });
  }, [allergenes]);

  function changerPersonnes(delta: number) {
    if (personnes === null) return;
    const n = Math.min(PERSONNES_MAX, Math.max(PERSONNES_MIN, personnes + delta));
    setPersonnes(n);
    void retenirPersonnes(n);
  }

  function changer(suite: AEviter) {
    setTable(suite);
    setRefus(!choisirAEviter(suite));
  }

  return (
    <>
      <div className={reglages.ligne}>
        <span>
          {tr("personnes")}
          <span className={reglages.sous}>{tr("personnesAide")}</span>
        </span>
        <span className={reglages.compteur} role="group" aria-label={tr("personnes")}>
          <button
            type="button"
            aria-label={tr("moins")}
            disabled={personnes === null || personnes <= PERSONNES_MIN}
            onClick={() => changerPersonnes(-1)}
          >
            −
          </button>
          <output aria-live="polite">{personnes ?? "…"}</output>
          <button
            type="button"
            aria-label={tr("plus")}
            disabled={personnes === null || personnes >= PERSONNES_MAX}
            onClick={() => changerPersonnes(1)}
          >
            +
          </button>
        </span>
      </div>

      <fieldset className={styles.groupe} disabled={table === null}>
        <legend>{t("regime")}</legend>
        <div className={etiquette.liste}>
          {CHOIX.map((c) => (
            <label key={c} className={`${etiquette.bouton} ${styles.regime}`}>
              <input
                type="radio"
                name="regime"
                checked={table !== null && (table.regime ?? "tout") === c}
                onChange={() => table && changer({ ...table, regime: c === "tout" ? null : c })}
              />
              <span>{t(`regimes.${c}`)}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.groupe} disabled={table === null}>
        <legend>{t("eviter")}</legend>
        <div className={etiquette.liste}>
          {allergenes.map((a) => (
            <label key={a.cle} className={etiquette.bouton} data-pas-pour={a.cle}>
              <input
                type="checkbox"
                name="eviter"
                checked={table?.allergenes.includes(a.cle) ?? false}
                onChange={(e) =>
                  table &&
                  changer({
                    ...table,
                    allergenes: e.target.checked
                      ? [...table.allergenes, a.cle]
                      : table.allergenes.filter((x) => x !== a.cle),
                  })
                }
              />
              {a.etiquette}
            </label>
          ))}
        </div>
      </fieldset>
      <p role="status" className={styles.refus}>
        {refus && t("refus")}
      </p>
    </>
  );
}
