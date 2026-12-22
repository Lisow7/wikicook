"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Onglets } from "@/components";
import { FichesAVerifier, type FicheAVerifier } from "./FichesAVerifier";
import { Relecture } from "./Relecture";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./relecture.module.css";

/**
 * Espace relecteur : la file (planche J5 D) et les fiches à vérifier (planche « Fiches à vérifier »).
 * Sans compte de relecteur, seule la file s'affiche, avec son message d'erreur.
 */
export function EspaceRelecture({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("Relecture");
  const [fiches, setFiches] = useState<FicheAVerifier[] | null | undefined>(undefined);

  const charger = useCallback(async () => {
    try {
      const r = await fetch("/api/relecture/fiches", {
        credentials: "same-origin",
        cache: "no-store",
      });
      setFiches(r.ok ? ((await r.json()) as { fiches: FicheAVerifier[] }).fiches : null);
    } catch {
      setFiches(null);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture au chargement
    void charger();
  }, [charger]);

  if (fiches === undefined) {
    return (
      <p className={styles.chargement} aria-busy="true">
        {t("chargement")}
      </p>
    );
  }
  if (fiches === null) return <Relecture langue={langue} />;
  return (
    <div className={r.espace}>
      <Onglets
        libelle={t("espace")}
        onglets={[
          { id: "file", titre: t("ongletFile"), contenu: <Relecture langue={langue} /> },
          {
            id: "fiches",
            titre: t("ongletFiches"),
            nombre: fiches.length,
            contenu: (
              <FichesAVerifier
                langue={langue}
                fiches={fiches}
                retirer={(v) => setFiches((f) => (f ? f.filter((x) => x.version !== v) : f))}
                recharger={() => void charger()}
              />
            ),
          },
        ]}
      />
    </div>
  );
}
