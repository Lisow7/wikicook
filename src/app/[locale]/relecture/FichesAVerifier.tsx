"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { regionParId } from "@/lib/contenu/regions";
import { envoyer } from "@/lib/compte/client";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./relecture.module.css";
import { grandEcran, useTouches } from "./useTouches";

/**
 * Fiches à vérifier (planche « Fiches à vérifier », A-D) : la liste des fiches pas encore relues en
 * entier, puis une fiche à la fois avec 4 points à cocher avant « Marquer comme vérifiée ».
 * Rien n'est modifié dans la fiche ; « Annuler » restaure la version d'avant.
 * Dès 900 px, la liste reste à gauche (planche F12, E2).
 */

export interface FicheAVerifier {
  recette: string;
  version: string;
  region: string;
  slug: string;
  titre: string;
  numero: number;
  sources: number;
  depuis: string;
  a_moi: boolean;
}

type Ecran =
  | { e: "liste" }
  | { e: "fiche"; version: string }
  | { e: "faite"; fiche: FicheAVerifier; suivante: FicheAVerifier | null };

const POINTS = [1, 2, 3, 4] as const;

export function FichesAVerifier({
  langue,
  fiches,
  retirer,
  recharger,
}: {
  langue: "fr" | "en";
  fiches: FicheAVerifier[];
  retirer: (version: string) => void;
  recharger: () => void;
}) {
  const t = useTranslations("Relecture.fiches");
  // Monté après la lecture de la liste, donc toujours dans le navigateur.
  const [ecran, setEcran] = useState<Ecran>(() =>
    fiches[0] && grandEcran() ? { e: "fiche", version: fiches[0].version } : { e: "liste" },
  );
  const [coches, setCoches] = useState<boolean[]>([false, false, false, false]);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState("");
  const [annonce, setAnnonce] = useState("");
  const titre = useRef<HTMLHeadingElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const boutonMarquer = useRef<HTMLButtonElement>(null);
  const date = new Intl.DateTimeFormat(langue, { dateStyle: "medium" });

  useEffect(() => {
    if (ecran.e !== "liste") titre.current?.focus();
  }, [ecran]);

  const adresse = (
    f: FicheAVerifier,
    quoi: "/recettes/[region]/[slug]" | "/modifier/[region]/[slug]",
  ) => {
    const reg = regionParId(f.region);
    if (!reg) return null;
    return getPathname({
      locale: langue,
      href: { pathname: quoi, params: { region: reg[langue].slug, slug: f.slug } },
    });
  };
  const nomRegion = (id: string) => regionParId(id)?.[langue].nom ?? id;

  function ouvrir(f: FicheAVerifier) {
    setCoches([false, false, false, false]);
    setErreur("");
    setEcran({ e: "fiche", version: f.version });
  }

  async function verifier(f: FicheAVerifier) {
    if (envoi || f.a_moi || coches.some((c) => !c)) return;
    setEnvoi(true);
    setErreur("");
    const lu = await envoyer("/api/relecture/fiches", { version: f.version });
    setEnvoi(false);
    if (lu.statut === 200) {
      const i = fiches.findIndex((x) => x.version === f.version);
      const reste = fiches.filter((x) => x.version !== f.version);
      retirer(f.version);
      setAnnonce(t("faiteAnnonce", { titre: f.titre }));
      setEcran({ e: "faite", fiche: f, suivante: reste[i] ?? reste[0] ?? null });
      return;
    }
    if (lu.statut === 409 || lu.statut === 404) {
      setErreur(t("conflit"));
      recharger();
      return;
    }
    setErreur(
      lu.statut === 403 ? t("refus") : lu.statut === 401 ? t("connexion") : t("indisponible"),
    );
  }

  async function annuler(f: FicheAVerifier) {
    if (envoi) return;
    setEnvoi(true);
    setErreur("");
    const lu = await envoyer("/api/fiches/restaurer", {
      version: f.version,
      motif: t("motifAnnuler"),
    });
    setEnvoi(false);
    if (lu.statut === 200) {
      setAnnonce(t("annulee", { titre: f.titre }));
      setEcran({ e: "liste" });
      recharger();
      return;
    }
    setErreur(t("indisponible"));
  }

  const ouverte = ecran.e === "fiche" ? ecran.version : null;

  /** Fiche suivante ou précédente de la liste (touches J et K). */
  function changerDeLigne(pas: 1 | -1) {
    const ici = fiches.findIndex((f) => f.version === ouverte);
    const f = fiches[ici < 0 ? 0 : ici + pas];
    if (f) ouvrir(f);
  }

  const touches = useTouches(zone, {
    j: () => changerDeLigne(1),
    k: () => changerDeLigne(-1),
    v: ouverte !== null && (() => boutonMarquer.current?.focus()),
  });

  const zoneAnnonce = (
    <p className={styles.cache} role="status">
      {annonce}
    </p>
  );
  const alerte = erreur ? (
    <p className={styles.alerte} role="alert">
      {erreur}
    </p>
  ) : null;

  // ——— D : confirmation ———
  function vueFaite({ fiche: f, suivante }: Extract<Ecran, { e: "faite" }>) {
    return (
      <div>
        <h2 ref={titre} tabIndex={-1} className={styles.grandTitre}>
          {f.titre}
        </h2>
        <div className={r.faite}>
          <strong>{t("faite")}</strong>
          <p>{t("faiteTexte", { numero: f.numero + 1 })}</p>
        </div>
        {alerte}
        {suivante ? (
          <button type="button" className={styles.plein} onClick={() => ouvrir(suivante)}>
            {t("suivante", { titre: suivante.titre })}
          </button>
        ) : (
          <p className={styles.info}>{t("plusRien")}</p>
        )}
        <div className={styles.boutons}>
          <button
            type="button"
            className={styles.contour}
            disabled={envoi}
            aria-busy={envoi}
            onClick={() => void annuler(f)}
          >
            {t("annuler", { numero: f.numero })}
          </button>
          <button
            type="button"
            className={`${styles.contour} ${r.retour}`}
            onClick={() => setEcran({ e: "liste" })}
          >
            {t("retourListe")}
          </button>
        </div>
      </div>
    );
  }

  // ——— B-C : une fiche ———
  function vueFiche(version: string) {
    const i = fiches.findIndex((x) => x.version === version);
    const f = fiches[i];
    if (!f) {
      return (
        <div>
          {alerte}
          <button type="button" className={styles.contour} onClick={() => setEcran({ e: "liste" })}>
            {t("retourListe")}
          </button>
        </div>
      );
    }
    const lien = adresse(f, "/recettes/[region]/[slug]");
    const modifier = adresse(f, "/modifier/[region]/[slug]");
    const pret = coches.every(Boolean) && !f.a_moi;
    return (
      <div>
        <p className={styles.meta}>{t("position", { n: i + 1, total: fiches.length })}</p>
        <h2 ref={titre} tabIndex={-1} className={styles.grandTitre}>
          {f.titre}
        </h2>
        <p className={styles.meta}>
          {t("ligne", { region: nomRegion(f.region), numero: f.numero, sources: f.sources })}
        </p>
        {lien ? (
          <a className={styles.contour} href={lien} target="_blank" rel="noopener">
            {t("ouvrir")}
            <span className={styles.cache}> {t("nouvelOnglet")}</span>
          </a>
        ) : null}
        {f.a_moi ? <p className={styles.info}>{t("aMoi")}</p> : null}
        {alerte}
        <h3 className={styles.rubrique}>{t("aVerifier")}</h3>
        {POINTS.map((n, k) => (
          <label key={n} className={styles.case}>
            <input
              type="checkbox"
              checked={coches[k] ?? false}
              onChange={(e) => setCoches((c) => c.map((x, j) => (j === k ? e.target.checked : x)))}
            />
            <span>{t(`point${n}`)}</span>
          </label>
        ))}
        <button
          ref={boutonMarquer}
          type="button"
          className={`${styles.plein} ${r.marquer}`}
          aria-keyshortcuts={touches ? "V" : undefined}
          aria-disabled={!pret || envoi}
          aria-describedby="verifier-aide"
          aria-busy={envoi}
          onClick={() => void verifier(f)}
        >
          {envoi ? t("envoi") : t("marquer")}
          {touches ? <kbd aria-hidden="true">V</kbd> : null}
        </button>
        <p id="verifier-aide" className={styles.aide}>
          {pret ? t("aide") : t("aideCases")}
        </p>
        <div className={styles.boutons}>
          {modifier ? (
            <a className={styles.contour} href={modifier}>
              {t("corriger")}
            </a>
          ) : null}
          <button
            type="button"
            className={styles.contour}
            onClick={() => {
              const suivante = fiches[i + 1] ?? fiches[0];
              if (suivante && suivante.version !== f.version) ouvrir(suivante);
              else setEcran({ e: "liste" });
            }}
          >
            {t("passer")}
          </button>
        </div>
      </div>
    );
  }

  // ——— A : la liste ———
  if (fiches.length === 0 && ecran.e === "liste") {
    return (
      <div className={r.etroit}>
        {zoneAnnonce}
        <p className={styles.info}>{t("vide")}</p>
      </div>
    );
  }
  return (
    <div ref={zone} className={r.cadre} data-ouvert={ecran.e !== "liste" || undefined}>
      {zoneAnnonce}
      <div className={r.cote}>
        <p className={styles.sous}>{t("intro")}</p>
        <ul className={r.file}>
          {fiches.map((f) => (
            <li key={f.version}>
              <button
                type="button"
                aria-current={f.version === ouverte || undefined}
                onClick={() => ouvrir(f)}
                className={r.ficheRegion}
                style={{ "--couleur-region": `var(--region-${f.region})` } as React.CSSProperties}
              >
                <span className={r.ligneTitre}>
                  <strong>{f.titre}</strong>
                  <span className={r.etiquetteCalme}>{t("brouillon")}</span>
                </span>
                <small>
                  {t("depuis", {
                    region: nomRegion(f.region),
                    date: date.format(new Date(f.depuis)),
                  })}
                </small>
              </button>
            </li>
          ))}
        </ul>
        {touches ? <p className={r.touches}>{t("touches")}</p> : null}
      </div>
      <div className={r.panneau}>
        {ecran.e === "faite"
          ? vueFaite(ecran)
          : ecran.e === "fiche"
            ? vueFiche(ecran.version)
            : null}
      </div>
    </div>
  );
}
