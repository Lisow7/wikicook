"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { envoyer } from "@/lib/compte/client";
import {
  changements,
  diffMots,
  type Changement,
  type FicheJson,
  type Json,
} from "@/lib/domain/edition";
import styles from "../../../modifier/[region]/[slug]/editeur.module.css";
import h from "./historique.module.css";

/** Historique d'une fiche (planche J5 E1-E2) : versions, comparaison, restauration (relecteurs). */

interface Ligne {
  genre: "version" | "proposition";
  id: string | null;
  numero: number | null;
  cree_le: string;
  auteur: string | null;
  importee: boolean;
  motif: string | null;
  verifiee: boolean;
  courante: boolean;
  statut: string | null;
}

type Ecran =
  | { e: "chargement" }
  | { e: "erreur"; quoi: "indisponible" | "introuvable" }
  | { e: "liste" }
  | { e: "comparer"; de: Ligne; a: Ligne; changes: Changement[] | null };

interface Props {
  langue: "fr" | "en";
  fiche: { id: string; titre: string; adresse: string };
}

function texteCourt(v: Json | undefined): string {
  if (v === undefined || v === null) return "";
  if (typeof v !== "object") return String(v);
  if (Array.isArray(v)) return v.map(texteCourt).join(", ");
  if (typeof v.texte === "string") return v.texte;
  if (typeof v.nom === "string") {
    const dose = [v.quantite, v.unite].filter((x) => x !== undefined && x !== null).join(" ");
    return `${dose} ${v.nom}`.trim();
  }
  if (typeof v.titre === "string") return v.titre;
  return JSON.stringify(v);
}

async function lireVersion(id: string): Promise<FicheJson> {
  const r = await fetch(`/api/fiches/version?id=${encodeURIComponent(id)}`, {
    credentials: "same-origin",
  });
  if (!r.ok) throw new Error(String(r.status));
  return ((await r.json()) as { contenu: FicheJson }).contenu;
}

export function Historique({ langue, fiche }: Props) {
  const t = useTranslations("Historique");
  const tm = useTranslations("Modifier");
  const [ecran, setEcran] = useState<Ecran>({ e: "chargement" });
  const [lignes, setLignes] = useState<Ligne[]>([]);
  const [relecteur, setRelecteur] = useState(false);
  const [choisie, setChoisie] = useState<string | null>(null);
  const [motif, setMotif] = useState("");
  const [motifErreur, setMotifErreur] = useState(false);
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; texte: string } | null>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const date = new Intl.DateTimeFormat(langue, { day: "numeric", month: "short", year: "numeric" });

  const charger = useCallback(async () => {
    setEcran({ e: "chargement" });
    try {
      const r = await fetch(`/api/fiches/historique?fiche=${encodeURIComponent(fiche.id)}`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (r.status === 404) return setEcran({ e: "erreur", quoi: "introuvable" });
      if (!r.ok) throw new Error(String(r.status));
      const lu = (await r.json()) as { relecteur: boolean; lignes: Ligne[] };
      setLignes(lu.lignes);
      setRelecteur(lu.relecteur);
      setEcran({ e: "liste" });
    } catch {
      setEcran({ e: "erreur", quoi: "indisponible" });
    }
  }, [fiche.id]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture au chargement
    void charger();
  }, [charger]);

  useEffect(() => {
    if (ecran.e === "liste" || ecran.e === "comparer") titre.current?.focus();
  }, [ecran.e]);

  const versions = lignes.filter((l) => l.genre === "version");
  const propositions = lignes.filter((l) => l.genre === "proposition");
  const courante = versions.find((v) => v.courante) ?? versions[0];

  async function comparer(de: Ligne, a: Ligne) {
    setMessage(null);
    setMotif("");
    setMotifErreur(false);
    setEcran({ e: "comparer", de, a, changes: null });
    try {
      const [avant, apres] = await Promise.all([lireVersion(de.id!), lireVersion(a.id!)]);
      setEcran({ e: "comparer", de, a, changes: changements(avant, apres) });
    } catch {
      setEcran({ e: "erreur", quoi: "indisponible" });
    }
  }

  async function restaurer(e: FormEvent, v: Ligne) {
    e.preventDefault();
    if (envoi) return;
    if (motif.trim().length < 3) return setMotifErreur(true);
    setEnvoi(true);
    const r = await envoyer("/api/fiches/restaurer", { version: v.id, motif: motif.trim() });
    setEnvoi(false);
    if (r.statut === 200) {
      setMessage({ ok: true, texte: t("restaure") });
      setChoisie(null);
      await charger();
      setMessage({ ok: true, texte: t("restaure") });
      return;
    }
    setMessage({
      ok: false,
      texte: r.statut === 403 ? t("restaurerRefuse") : t("indisponible"),
    });
  }

  const auteur = (l: Ligne) => (l.importee ? t("import") : (l.auteur ?? t("ancienMembre")));

  const libelle = (c: Changement) => {
    const [, a, b] = c.cle.split(":");
    if (c.genre === "info") return `${tm("elements.info")}\u202f: ${tm(`champs.${a}`)}`;
    if (c.genre === "etape") return `${tm("elements.etape")} ${a}.${b}`;
    if (c.genre === "temps") return tm("temps", { numero: a ?? "" });
    if (c.genre === "ingredient") return `${tm("elements.ingredient")} · ${a ?? ""}`;
    return tm(`elements.${c.genre}`);
  };

  if (ecran.e === "chargement") {
    return (
      <p className={styles.chargement} aria-busy="true">
        {t("chargement")}
      </p>
    );
  }
  if (ecran.e === "erreur") {
    return (
      <div>
        <p className={styles.alerte} role="alert">
          {t(ecran.quoi)}
        </p>
        {ecran.quoi === "indisponible" ? (
          <button type="button" className={styles.contour} onClick={() => void charger()}>
            {t("reessayer")}
          </button>
        ) : (
          <a className={styles.contour} href={fiche.adresse}>
            {t("voirFiche")}
          </a>
        )}
      </div>
    );
  }

  // ——— Comparer et restaurer (E2) ———
  if (ecran.e === "comparer") {
    const { de, a, changes } = ecran;
    const ancienne = de.courante ? a : de;
    return (
      <div>
        <p className={styles.meta}>{t("comparaison", { de: de.numero ?? 0, a: a.numero ?? 0 })}</p>
        <h2 ref={titre} tabIndex={-1} className={styles.grandTitre}>
          {fiche.titre}
        </h2>
        {message ? (
          <p
            className={message.ok ? styles.info : styles.alerte}
            role={message.ok ? "status" : "alert"}
          >
            {message.texte}
          </p>
        ) : null}
        {changes === null ? (
          <p className={styles.chargement} aria-busy="true">
            {t("chargement")}
          </p>
        ) : changes.length === 0 ? (
          <p className={styles.sous}>{t("aucunChangement")}</p>
        ) : (
          <ul className={h.differences}>
            {changes.map((c) => {
              const avant = texteCourt(c.avant);
              const apres = texteCourt(c.apres);
              const texte = typeof c.avant === "string" && typeof c.apres === "string";
              return (
                <li key={c.cle}>
                  <h3>{libelle(c)}</h3>
                  {texte ? (
                    <p>
                      {diffMots(avant, apres).map((m, i) =>
                        m.genre === "-" ? (
                          <del key={i}>{m.texte}</del>
                        ) : m.genre === "+" ? (
                          <ins key={i}>{m.texte}</ins>
                        ) : (
                          <span key={i}>{m.texte}</span>
                        ),
                      )}
                    </p>
                  ) : (
                    <>
                      {avant ? (
                        <p className={h.moins}>
                          <span aria-hidden="true">−</span> <del>{avant}</del>
                        </p>
                      ) : null}
                      {apres ? (
                        <p className={h.plus}>
                          <span aria-hidden="true">+</span> <ins>{apres}</ins>
                        </p>
                      ) : null}
                    </>
                  )}
                </li>
              );
            })}
          </ul>
        )}
        {relecteur && !ancienne.courante && ancienne.id ? (
          <form onSubmit={(e) => void restaurer(e, ancienne)} noValidate>
            <h3 className={styles.rubrique}>{t("relecteurSeulement")}</h3>
            <div className={styles.champ}>
              <label htmlFor="motif-restaurer">{t("motif")}</label>
              <textarea
                id="motif-restaurer"
                rows={2}
                maxLength={500}
                value={motif}
                onChange={(e) => {
                  setMotif(e.target.value);
                  setMotifErreur(false);
                }}
                aria-invalid={motifErreur}
                aria-describedby="motif-restaurer-aide"
              />
              <small id="motif-restaurer-aide" className={motifErreur ? styles.erreur : undefined}>
                {motifErreur
                  ? t("motifErreur")
                  : t("restaurerAide", { numero: ancienne.numero ?? 0 })}
              </small>
            </div>
            <button type="submit" className={styles.contour} disabled={envoi} aria-busy={envoi}>
              {envoi ? t("envoi") : t("restaurer", { numero: ancienne.numero ?? 0 })}
            </button>
          </form>
        ) : null}
        <div className={styles.pied}>
          <button type="button" className={styles.lien} onClick={() => setEcran({ e: "liste" })}>
            {t("retour")}
          </button>
        </div>
      </div>
    );
  }

  // ——— La liste (E1) ———
  const choix = versions.find((v) => v.id === choisie) ?? null;
  const precedente = choix ? versions.find((v) => v.numero === (choix.numero ?? 0) - 1) : undefined;
  return (
    <div>
      <p className={styles.meta}>
        {t("resume", {
          titre: fiche.titre,
          versions: versions.length,
          propositions: propositions.length,
        })}
      </p>
      <h2 ref={titre} tabIndex={-1} className={styles.cache}>
        {t("versions")}
      </h2>
      <p className={styles.sous}>{t("intro")}</p>
      {message ? (
        <p className={message.ok ? styles.info : styles.alerte} role="status">
          {message.texte}
        </p>
      ) : null}
      <ul className={h.versions}>
        {propositions.map((p, i) => (
          <li key={`p${i}`}>
            <p className={h.entete}>
              <span>
                <span aria-hidden="true">—</span> {date.format(new Date(p.cree_le))}
              </span>
              <span className={h.etiquette} data-etat="attente">
                {t("enAttente")}
              </span>
            </p>
            <p className={h.texte}>{t("propositionTexte")}</p>
          </li>
        ))}
        {versions.map((v) => (
          <li key={v.id}>
            <label className={h.choix}>
              <input
                type="radio"
                name="version"
                checked={choisie === v.id}
                onChange={() => setChoisie(v.id)}
              />
              <span className={h.entete}>
                <span>
                  <strong>{t("version", { numero: v.numero ?? 0 })}</strong>{" "}
                  {date.format(new Date(v.cree_le))} · {auteur(v)}
                </span>
                <span className={h.etiquette} data-etat={v.verifiee ? "verifiee" : "publiee"}>
                  {v.verifiee ? t("verifiee") : t("publiee")}
                </span>
              </span>
              <span className={h.texte}>{v.motif}</span>
              {v.courante ? <small className={h.actuelle}>{t("actuelle")}</small> : null}
            </label>
          </li>
        ))}
      </ul>
      {choix ? (
        <div className={styles.pile}>
          {!choix.courante && courante ? (
            <button
              type="button"
              className={styles.plein}
              onClick={() => void comparer(choix, courante)}
            >
              {t("comparer")}
            </button>
          ) : null}
          {precedente ? (
            <button
              type="button"
              className={styles.contour}
              onClick={() => void comparer(precedente, choix)}
            >
              {t("comparerPrecedente")}
            </button>
          ) : null}
        </div>
      ) : (
        <p className={styles.aide}>{t("choisir")}</p>
      )}
    </div>
  );
}
