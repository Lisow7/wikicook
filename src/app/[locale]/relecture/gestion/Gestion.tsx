"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { useFormatter, useTranslations } from "next-intl";
import styles from "../../modifier/[region]/[slug]/editeur.module.css";
import r from "../a-faire.module.css";
import { Annonce as Bandeau } from "../Annonce";
import { useDecisions } from "../useDecisions";
import { useGrandEcran } from "../useTouches";
import { Comptes, Ecrits, Suspendre, VoirCompte } from "./Comptes";
import g from "./gestion.module.css";
import { Attendre, ContexteGestion, useGestion, useLecture, type Vue } from "./outils";
import { Annonce, Contributions } from "./Reglages";
import { Journal, Retires } from "./Traces";
import type { Resume } from "./types";

/**
 * « Gestion » (planche « Garder la main ») : quatre réglages et le journal, pour l'administrateur
 * seul. L'écran ouvert est dans l'adresse : le bouton « retour » du téléphone marche.
 */

const VUES: readonly Vue[] = [
  "contributions",
  "annonce",
  "comptes",
  "compte",
  "suspendre",
  "ecrits",
  "retires",
  "journal",
];
const MENU = ["contributions", "annonce", "comptes", "retires", "journal"] as const;
const UUID = /^[0-9a-f-]{36}$/i;

/** La ligne du menu à laquelle appartient un écran. */
const menuDe = (vue: Vue) =>
  vue === "compte" || vue === "suspendre" || vue === "ecrits" ? "comptes" : vue;

export function Gestion({ langue }: { langue: "fr" | "en" }) {
  const lectures = useRef(new Set<() => Promise<boolean>>());
  const relire = useCallback(async () => {
    const faites = await Promise.all([...lectures.current].map((lire) => lire()));
    return faites.every(Boolean);
  }, []);
  const decisions = useDecisions(relire);
  const inscrire = useCallback((lire: () => Promise<boolean>) => {
    lectures.current.add(lire);
    return () => void lectures.current.delete(lire);
  }, []);
  const aller = useCallback((vue: Vue | null, id?: string) => {
    const question = new URLSearchParams({ ...(vue ? { vue } : {}), ...(id ? { id } : {}) });
    window.history.pushState(null, "", `${window.location.pathname}?${question}`);
    window.scrollTo(0, 0);
  }, []);
  const outils = useMemo(
    () => ({ langue, decisions, inscrire, aller }),
    [langue, decisions, inscrire, aller],
  );
  return (
    <ContexteGestion value={outils}>
      <Ecrans />
    </ContexteGestion>
  );
}

function Ecrans() {
  const lecture = useLecture<Resume>("vue=resume");
  return (
    <div>
      {lecture.e === "pret" ? (
        <Pret resume={lecture.lu} />
      ) : (
        <div className={r.etroit}>
          <Attendre lecture={lecture}>{() => null}</Attendre>
        </div>
      )}
    </div>
  );
}

function Pret({ resume }: { resume: Resume }) {
  const t = useTranslations("Gestion");
  const format = useFormatter();
  const grand = useGrandEcran();
  const { decisions, aller } = useGestion();
  const zone = useRef<HTMLDivElement>(null);
  const question = useSearchParams();
  const demandee = question.get("vue") as Vue | null;
  const id = question.get("id") ?? "";
  const connue =
    demandee &&
    VUES.includes(demandee) &&
    (!["compte", "suspendre", "ecrits"].includes(demandee) || UUID.test(id))
      ? demandee
      : null;
  // Sur ordinateur, un écran est toujours ouvert à droite.
  const vue = connue ?? (grand ? "contributions" : null);

  const { recettes, versions } = resume;
  const etat = {
    contributions: t(`etats.${resume.contributions}.titre`),
    annonce: resume.annonce
      ? t("annonceEtat.oui", {
          date: format.dateTime(new Date(resume.annonce.fin), { day: "numeric", month: "long" }),
        })
      : t("annonceEtat.non"),
    comptes: t("suspendus", { n: resume.suspendus }),
    retires:
      recettes + versions === 0
        ? t("retiresAucun")
        : t("retiresNombre", {
            recettes,
            versions,
            deux: recettes > 0 && versions > 0 ? "oui" : "non",
          }),
    journal: t("journalAide"),
  };

  // De retour au menu, sur téléphone : la lecture reprend à la ligne d'où l'on vient.
  const precedente = useRef<Vue | null>(null);
  useEffect(() => {
    const avant = precedente.current;
    precedente.current = vue;
    if (!vue && avant)
      zone.current?.querySelector<HTMLElement>(`[data-menu="${menuDe(avant)}"]`)?.focus();
  }, [vue]);

  const menu = (
    <nav aria-label={t("titre")}>
      <ul className={`${r.lignes} ${g.menu}`}>
        {MENU.map((m) => (
          <li key={m}>
            <button
              type="button"
              data-menu={m}
              className={g.ligne}
              aria-current={(vue && menuDe(vue) === m) || undefined}
              onClick={() => aller(m)}
            >
              <strong>{t(`menu.${m}`)}</strong>
              <small className={r.meta}>{etat[m]}</small>
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );

  const ecran =
    vue === "contributions" ? (
      <Contributions resume={resume} />
    ) : vue === "annonce" ? (
      // Une autre annonce enregistrée : le formulaire repart d'elle.
      <Annonce key={resume.annonce?.fin ?? "aucune"} resume={resume} />
    ) : vue === "comptes" ? (
      <Comptes />
    ) : vue === "compte" ? (
      <VoirCompte key={id} id={id} />
    ) : vue === "suspendre" ? (
      <Suspendre key={id} id={id} />
    ) : vue === "ecrits" ? (
      <Ecrits key={id} id={id} />
    ) : vue === "retires" ? (
      <Retires />
    ) : vue === "journal" ? (
      <Journal />
    ) : null;

  const dessus: { vue: Vue | null; nom: string } | null =
    vue === "suspendre" || vue === "ecrits"
      ? { vue: "compte", nom: t("retourCompte") }
      : vue === "compte"
        ? { vue: "comptes", nom: t("retourComptes") }
        : vue && !grand
          ? { vue: null, nom: t("retourGestion") }
          : null;

  const ouvert = vue ? (
    <>
      {dessus ? (
        <button
          type="button"
          className={r.lien}
          onClick={() => aller(dessus.vue, dessus.vue === "compte" ? id : undefined)}
        >
          {dessus.nom}
        </button>
      ) : null}
      <h2 className={styles.cache}>{t(`menu.${menuDe(vue)}`)}</h2>
      {ecran}
    </>
  ) : null;

  const erreur = (statut: number) =>
    t(
      `echecs.${
        statut === 0
          ? "reseau"
          : statut === 400
            ? "format"
            : statut === 401
              ? "connexion"
              : statut === 403
                ? "role"
                : statut === 404
                  ? "traitee"
                  : statut === 409
                    ? "impossible"
                    : "serveur"
      }`,
    );

  return (
    <div ref={zone}>
      {grand ? (
        <div className={r.cadre}>
          <div className={r.cote}>{menu}</div>
          <div className={r.panneau}>{ouvert}</div>
        </div>
      ) : (
        <div className={r.etroit}>{ouvert ?? menu}</div>
      )}
      <Bandeau
        decisions={decisions}
        erreur={erreur}
        rendre={() => zone.current?.querySelector<HTMLElement>("[data-tete], [data-menu]")?.focus()}
      />
    </div>
  );
}
