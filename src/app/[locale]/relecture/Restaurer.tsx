"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { envoyer } from "@/lib/compte/client";
import { changements, type Changement, type FicheJson } from "@/lib/domain/edition";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";
import { Changements } from "./Difference";
import { Raisons } from "./Raisons";
import type { FicheARestaurer } from "./types";
import type { Decision } from "./useDecisions";

/**
 * Restaurer une ancienne version (planche « À faire ») : la version choisie et ce qui change, sur un
 * seul écran. Le même depuis la boîte et depuis l'Historique.
 */

interface Version {
  genre: "version" | "proposition";
  id: string;
  numero: number;
  cree_le: string;
  auteur: string | null;
  motif: string | null;
  courante: boolean;
  masquee?: string | null;
}

const RAISONS = ["essai", "erreur", "spam"] as const;

/** La décision de restaurer, prête à partir. */
export function restauration(version: string, motif: string, texte: string): Decision {
  return {
    id: `restaurer:${version}`,
    texte,
    envoyer: (survit) => envoyer("/api/fiches/restaurer", { version, motif }, survit),
  };
}

async function lireVersion(id: string, signal: AbortSignal): Promise<FicheJson> {
  const lu = await fetch(`/api/fiches/version?id=${encodeURIComponent(id)}`, {
    credentials: "same-origin",
    signal,
  });
  if (!lu.ok) throw new Error(String(lu.status));
  return ((await lu.json()) as { contenu: FicheJson }).contenu;
}

export function Restaurer({
  langue,
  fiche,
  depart,
  decider,
}: {
  langue: "fr" | "en";
  fiche: FicheARestaurer;
  /** Version proposée d'office ; sinon, celle d'avant la version en ligne. */
  depart?: string;
  decider: (d: Decision) => void;
}) {
  const t = useTranslations("Decider");
  const [versions, setVersions] = useState<Version[] | null | "erreur">(null);
  const [choisie, setChoisie] = useState<string | null>(depart ?? null);
  const [diff, setDiff] = useState<{ de: string; liste: Changement[] | "erreur" } | null>(null);
  const [feuille, setFeuille] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const date = new Intl.DateTimeFormat(langue, { day: "numeric", month: "short", year: "numeric" });

  const charger = useCallback(async () => {
    setVersions(null);
    try {
      const adresse = `${fiche.region}/${fiche.slug}`;
      const lu = await fetch(`/api/fiches/historique?fiche=${encodeURIComponent(adresse)}`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!lu.ok) throw new Error(String(lu.status));
      const lignes = ((await lu.json()) as { lignes: Version[] }).lignes.filter(
        (l) => l.genre === "version" && !l.masquee,
      );
      setVersions(lignes);
      setChoisie((c) => c ?? lignes.find((l) => !l.courante)?.id ?? null);
    } catch {
      setVersions("erreur");
    }
  }, [fiche.region, fiche.slug]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture au chargement
    void charger();
    titre.current?.focus({ preventScroll: true });
  }, [charger]);

  const enLigne = Array.isArray(versions) ? versions.find((v) => v.courante) : undefined;
  const choix = Array.isArray(versions) ? versions.find((v) => v.id === choisie) : undefined;
  const idEnLigne = enLigne?.id;
  const idChoix = choix?.id;

  useEffect(() => {
    if (!idEnLigne || !idChoix) return;
    const arret = new AbortController();
    Promise.all([lireVersion(idEnLigne, arret.signal), lireVersion(idChoix, arret.signal)])
      .then(([avant, apres]) => setDiff({ de: idChoix, liste: changements(avant, apres) }))
      .catch(() => {
        if (!arret.signal.aborted) setDiff({ de: idChoix, liste: "erreur" });
      });
    return () => arret.abort();
  }, [idEnLigne, idChoix]);

  const liste = diff && diff.de === idChoix ? diff.liste : null;
  const signature = (v: Version) =>
    [date.format(new Date(v.cree_le)), v.auteur].filter(Boolean).join(" · ");

  return (
    <div>
      <h2 ref={titre} tabIndex={-1} className={r.titre}>
        {fiche.titre}
      </h2>
      {versions === null ? (
        <p className={styles.chargement} aria-busy="true">
          {t("chargement")}
        </p>
      ) : versions === "erreur" ? (
        <>
          <p className={styles.alerte} role="alert">
            {t("versionsErreur")}
          </p>
          <div className={r.boutons}>
            <button type="button" className={r.contour} onClick={() => void charger()}>
              {t("reessayer")}
            </button>
          </div>
        </>
      ) : versions.length < 2 ? (
        <p className={styles.info}>{t("uneSeule")}</p>
      ) : (
        <>
          <fieldset className={r.versions}>
            <legend className={r.rubrique}>{t("quelleVersion")}</legend>
            {versions.map((v) =>
              v.courante ? (
                <div key={v.id} className={r.version}>
                  <span aria-hidden="true" />
                  <span>
                    <strong>v{v.numero}</strong>, {t("enLigne")}
                    <span className={r.meta}>{signature(v)}</span>
                    {v.motif}
                  </span>
                </div>
              ) : (
                <label key={v.id} className={r.version}>
                  <input
                    type="radio"
                    name="version"
                    checked={v.id === choisie}
                    onChange={() => setChoisie(v.id)}
                  />
                  <span>
                    <strong>v{v.numero}</strong>
                    <span className={r.meta}>{signature(v)}</span>
                    {v.motif}
                  </span>
                </label>
              ),
            )}
          </fieldset>
          {choix ? (
            <>
              <h3 className={r.rubrique}>{t("ceQuiChange", { numero: choix.numero })}</h3>
              {liste === null ? (
                <p className={styles.chargement} aria-busy="true">
                  {t("chargement")}
                </p>
              ) : liste === "erreur" ? (
                <p className={styles.alerte} role="alert">
                  {t("versionsErreur")}
                </p>
              ) : liste.length === 0 ? (
                <p className={styles.sous}>{t("pareil")}</p>
              ) : (
                <Changements langue={langue} liste={liste} noms={[t("cotEnLigne"), t("apres")]} />
              )}
              <div className={r.boutons}>
                <button type="button" className={r.plein} onClick={() => setFeuille(true)}>
                  {t("restaurer", { numero: choix.numero })}
                </button>
              </div>
              <p className={styles.aide}>{t("restaurerAide")}</p>
            </>
          ) : null}
        </>
      )}
      {feuille && choix ? (
        <Raisons
          titre={t("restaurerParce", { numero: choix.numero })}
          aide={t("restaurerNote")}
          raisons={RAISONS.map((cle) => ({ cle, titre: t(`raisons.${cle}`) }))}
          fermer={() => setFeuille(false)}
          choisir={(motif) => {
            setFeuille(false);
            decider(restauration(choix.id, motif, t("restauree", { numero: choix.numero })));
          }}
        />
      ) : null}
    </div>
  );
}
