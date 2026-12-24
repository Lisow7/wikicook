"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { envoyer } from "@/lib/compte/client";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";
import type { FicheAVerifier } from "./types";
import type { Decision } from "./useDecisions";

const POINTS = [1, 2, 3, 4] as const;

/** Vérifier une fiche entière (planche « À faire ») : 4 points à cocher, ou corriger, ou restaurer. */
export function Verifier({
  fiche: f,
  liens,
  decider,
  restaurer,
}: {
  fiche: FicheAVerifier;
  liens: { fiche: string | null; editeur: string | null };
  decider: (d: Decision) => void;
  restaurer: () => void;
}) {
  const t = useTranslations("Relecture.verifier");
  const [coches, setCoches] = useState<readonly boolean[]>(POINTS.map(() => false));
  const titre = useRef<HTMLHeadingElement>(null);
  const faits = coches.filter(Boolean).length;
  const pret = faits === POINTS.length;

  useEffect(() => {
    titre.current?.focus({ preventScroll: true });
  }, []);

  return (
    <div>
      <p className={r.meta}>{t("ligne", { numero: f.numero, sources: f.sources })}</p>
      <h2 ref={titre} tabIndex={-1} className={r.titre}>
        {f.titre}
      </h2>
      {liens.fiche ? (
        <a className={r.lien} href={liens.fiche} target="_blank" rel="noopener">
          {t("ouvrir")}
          <span className={styles.cache}> {t("nouvelOnglet")}</span>
        </a>
      ) : null}
      {f.a_moi ? <p className={styles.info}>{t("aMoi")}</p> : null}
      <fieldset className={r.points}>
        <legend className={r.rubrique}>
          {t("points")} <span>{t("avancement", { n: faits })}</span>
        </legend>
        {POINTS.map((n, k) => (
          <label key={n}>
            <input
              type="checkbox"
              checked={coches[k] ?? false}
              onChange={(e) => setCoches((c) => c.map((x, j) => (j === k ? e.target.checked : x)))}
            />
            <span>{t(`point${n}`)}</span>
          </label>
        ))}
      </fieldset>
      <div className={r.boutons}>
        <button
          type="button"
          className={r.plein}
          aria-disabled={!pret}
          aria-describedby="verifier-aide"
          onClick={() => {
            if (!pret) return;
            decider({
              id: f.version,
              texte: t("faite", { titre: f.titre }),
              envoyer: (survit) => envoyer("/api/relecture/fiches", { version: f.version }, survit),
            });
          }}
        >
          {t("marquer")}
        </button>
      </div>
      <p id="verifier-aide" className={styles.aide}>
        {pret ? t("aide") : t("aideCases")}
      </p>
      <div className={r.boutons}>
        {liens.editeur ? (
          <a className={r.contour} href={liens.editeur}>
            {t("corriger")}
          </a>
        ) : null}
        {f.numero > 1 ? (
          <button type="button" className={r.contour} onClick={restaurer}>
            {t("restaurer")}
          </button>
        ) : null}
      </div>
    </div>
  );
}
