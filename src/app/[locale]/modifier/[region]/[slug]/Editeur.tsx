"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Onglets } from "@/components";
import { Link } from "@/i18n/navigation";
import { incoherences, schemaFiche } from "@/lib/contenu/schema";
import { doseAffichee } from "@/lib/domain/doses";
import {
  CHAMPS_INFOS,
  changements,
  comparerTrois,
  fusionner,
  identifiant,
  renommerDose,
  type Changement,
  type Conflit,
  type FicheJson,
  type Json,
} from "@/lib/domain/edition";
import { FeuilleIngredient, type EntreeLexique, type IngredientEdite } from "./FeuilleIngredient";
import { Prevenir } from "./Prevenir";
import styles from "./editeur.module.css";

/**
 * Modifier une fiche (SPEC F9, planche J5 C1-C4, F1-F3). Champs structurés, jamais de texte
 * libre pour les doses. Le brouillon reste sur l'appareil jusqu'à l'envoi. La base décide de
 * ce qui est publié tout de suite et de ce qui attend un relecteur ; l'éditeur le montre avant.
 */

interface Props {
  langue: "fr" | "en";
  fiche: { id: string; titre: string; adresse: string; signaler: string };
  lexique: readonly EntreeLexique[];
  /** Bac à sable des relecteurs : ni compte, ni base, ni brouillon ; l'envoi reste dans la page. */
  essai?: {
    depart: FicheJson;
    contenu: FicheJson;
    envoyer: (contenu: FicheJson, motif: string) => void;
  };
}

interface Compte {
  connecte: boolean;
  profil: boolean;
  regles: boolean;
  nouveau: boolean;
}

interface Edition {
  recette: string;
  base: string;
  contenu: FicheJson;
  versions: number;
}

interface Brouillon {
  base: string;
  /** La version de départ, pour comparer et fusionner si la fiche a changé depuis. */
  depart: FicheJson;
  contenu: FicheJson;
  motif: string;
  le: string;
}

type Groupe = { groupe: string; liste: IngredientEdite[] };
type EtapeJ = { texte: string; duree_min?: number; note?: string };
type TempsJ = { titre: string; duree_min: number; etapes: EtapeJ[] };
type SourceJ = {
  titre: string;
  auteur: string;
  url: string;
  niveau: "A" | "B" | "C";
  consulte_le: string;
};

type Ecran =
  | { e: "chargement" }
  | { e: "erreur"; quoi: "indisponible" | "introuvable" }
  | { e: "connexion"; profil: boolean }
  | { e: "regles" }
  | { e: "edition" }
  | { e: "envoi" }
  | { e: "conflit"; actuelle: Edition; gardes: Changement[]; conflits: Conflit[] }
  | { e: "fini"; publie: boolean }
  | { e: "ferme"; ferme: Ferme };

/** « Gestion » a fermé l'éditeur : pause pour tous, ou compte suspendu (jusqu'à `fin`). */
interface Ferme {
  pourquoi: "pause" | "suspendu";
  fin: string | null;
}

type ErreurEnvoi =
  "" | "horsLigne" | "indisponible" | "trop" | "regles" | "refuse" | "motif" | "fiche";

function cleBrouillon(fiche: string) {
  return `wk-modifier:${fiche}`;
}

/** Brouillons retrouvés mais pas encore repris ni jetés : gardés à part du travail en cours. */
function cleAnciens(fiche: string) {
  return `wk-modifier-anciens:${fiche}`;
}
const MAX_BROUILLONS = 3;

function lireCle(cle: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(cle) ?? "null");
  } catch {
    return null;
  }
}

/** Tous les brouillons de cette fiche, le plus récent d'abord. */
function lireBrouillons(fiche: string): Brouillon[] {
  const anciens = lireCle(cleAnciens(fiche));
  const lus = [lireCle(cleBrouillon(fiche)), ...(Array.isArray(anciens) ? anciens : [])];
  return (lus as (Brouillon | null)[]).filter(
    (b): b is Brouillon =>
      typeof b?.base === "string" &&
      typeof b.contenu === "object" &&
      b.contenu !== null &&
      typeof b.depart === "object" &&
      b.depart !== null,
  );
}

/** Écrit les brouillons ; faux si l'appareil n'a rien pu garder (stockage plein ou interdit). */
function garderBrouillons(fiche: string, courant: Brouillon | null, anciens: Brouillon[]) {
  const ecrire = (cle: string, v: unknown) =>
    v ? localStorage.setItem(cle, JSON.stringify(v)) : localStorage.removeItem(cle);
  try {
    // Les anciens d'abord : si la place manque, celui qu'on a retrouvé n'est pas encore remplacé.
    ecrire(cleAnciens(fiche), anciens.length > 0 ? anciens.slice(0, MAX_BROUILLONS) : null);
    ecrire(cleBrouillon(fiche), courant);
    return true;
  } catch {
    return false;
  }
}

function texteCourt(v: Json | undefined): string {
  if (v === undefined || v === null) return "";
  if (typeof v !== "object") return String(v);
  if (Array.isArray(v)) return v.map(texteCourt).join(", ");
  if (typeof v.texte === "string") return v.texte;
  if (typeof v.nom === "string") return `${v.quantite ?? ""} ${v.nom}`.trim();
  if (Array.isArray(v.etapes)) return `${v.titre ?? ""} (${v.etapes.map(texteCourt).join(" / ")})`;
  if (typeof v.titre === "string") return v.titre;
  return JSON.stringify(v);
}

export function Editeur({ langue, fiche, lexique, essai }: Props) {
  const t = useTranslations("Modifier");
  const [ecran, setEcran] = useState<Ecran>({ e: essai ? "edition" : "chargement" });
  const [compte, setCompte] = useState<Compte | null>(null);
  const [edition, setEdition] = useState<Edition | null>(
    essai ? { recette: "", base: "", contenu: essai.depart, versions: 1 } : null,
  );
  const [contenu, setContenu] = useState<FicheJson | null>(
    essai ? structuredClone(essai.contenu) : null,
  );
  const [motif, setMotif] = useState("");
  const [retrouves, setRetrouves] = useState<Brouillon[]>([]);
  const retrouve = retrouves[0];
  const [garde, setGarde] = useState(false);
  const [accepte, setAccepte] = useState(false);
  const [accepteErreur, setAccepteErreur] = useState(false);
  const [feuille, setFeuille] = useState<{ groupe: number; id: string | null } | null>(null);
  const [apercu, setApercu] = useState<{
    categories: string[];
    alertes: { code: string; detail: string }[];
  } | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [erreurEnvoi, setErreurEnvoi] = useState<ErreurEnvoi>("");
  const [detailErreur, setDetailErreur] = useState("");
  const [choix, setChoix] = useState<Record<string, "mienne" | "leur">>({});
  const [problemes, setProblemes] = useState<string[]>([]);
  const titreEcran = useRef<HTMLHeadingElement>(null);
  const charge = useRef(false);

  const charger = useCallback(async () => {
    setEcran({ e: "chargement" });
    try {
      const r = await fetch(`/api/fiches/edition?fiche=${encodeURIComponent(fiche.id)}`, {
        credentials: "same-origin",
        cache: "no-store",
      });
      const lu = (await r.json().catch(() => ({}))) as Partial<Edition> & {
        compte?: Compte;
        ferme?: Ferme | null;
        erreur?: string;
      };
      if (lu.compte) setCompte(lu.compte);
      if (!lu.compte && !r.ok) {
        setEcran({ e: "erreur", quoi: "indisponible" });
        return;
      }
      if (!lu.compte?.connecte || !lu.compte.profil) {
        setEcran({ e: "connexion", profil: Boolean(lu.compte?.connecte) });
        return;
      }
      if (!r.ok || !lu.recette || !lu.base || !lu.contenu) {
        setEcran({ e: "erreur", quoi: r.status === 404 ? "introuvable" : "indisponible" });
        return;
      }
      const ed: Edition = {
        recette: lu.recette,
        base: lu.base,
        contenu: lu.contenu,
        versions: lu.versions ?? 1,
      };
      setEdition(ed);
      const brouillons = lireBrouillons(fiche.id);
      if (lu.ferme) {
        const b = brouillons[0];
        // Le brouillon se montre, mais ne part pas.
        if (b) {
          setEdition({ ...ed, base: b.base, contenu: b.depart });
          setMotif(b.motif);
        }
        setContenu(structuredClone(b?.contenu ?? ed.contenu));
        setEcran({ e: "ferme", ferme: lu.ferme });
        return;
      }
      const publie = JSON.stringify(ed.contenu);
      setRetrouves(brouillons.filter((b) => JSON.stringify(b.contenu) !== publie));
      setContenu(structuredClone(ed.contenu));
      charge.current = true;
      setEcran(lu.compte.regles ? { e: "edition" } : { e: "regles" });
    } catch {
      setEcran({ e: "erreur", quoi: "indisponible" });
    }
  }, [fiche.id]);

  const lire = !essai;
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture au chargement
    if (lire) void charger();
  }, [charger, lire]);

  // Le brouillon est gardé sur l'appareil à chaque changement (F3). Un brouillon retrouvé, tant
  // qu'il n'est ni repris ni jeté, reste à côté : le nouveau travail ne l'efface pas.
  useEffect(() => {
    if (!charge.current || !edition || !contenu) return;
    const modifie =
      JSON.stringify(contenu) !== JSON.stringify(edition.contenu) || motif.trim() !== "";
    const courant: Brouillon = {
      base: edition.base,
      depart: edition.contenu,
      contenu,
      motif,
      le: new Date().toISOString(),
    };
    const ecrit = modifie
      ? garderBrouillons(fiche.id, courant, retrouves)
      : garderBrouillons(fiche.id, retrouves[0] ?? null, retrouves.slice(1));
    setGarde(ecrit);
  }, [contenu, motif, edition, fiche.id, retrouves]);

  useEffect(() => {
    if (ecran.e !== "chargement") titreEcran.current?.focus();
  }, [ecran.e]);

  const liste = useMemo(
    () => (edition && contenu ? changements(edition.contenu, contenu) : []),
    [edition, contenu],
  );

  const groupes = (contenu?.ingredients ?? []) as unknown as Groupe[];
  const temps = (contenu?.temps ?? []) as unknown as TempsJ[];
  const sources = (contenu?.sources ?? []) as unknown as SourceJ[];
  const ids = groupes.flatMap((g) => g.liste.map((i) => i.id));
  const avant = useMemo(() => {
    const m = new Map<string, Json>();
    for (const g of (edition?.contenu.ingredients ?? []) as unknown as Groupe[])
      for (const i of g.liste) m.set(i.id, i as unknown as Json);
    return m;
  }, [edition]);

  /** Reprend le brouillon retrouvé ; ce qui vient d'être écrit prend sa place, rien n'est perdu. */
  function reprendre(b: Brouillon) {
    if (!edition || !contenu) return;
    const enCours: Brouillon = {
      base: edition.base,
      depart: edition.contenu,
      contenu,
      motif,
      le: new Date().toISOString(),
    };
    setRetrouves((r) => [...(liste.length > 0 || motif.trim() ? [enCours] : []), ...r.slice(1)]);
    // Repris sur sa propre version de départ : un conflit éventuel se règle à l'envoi.
    setEdition({ ...edition, base: b.base, contenu: b.depart });
    setContenu(b.contenu);
    setMotif(b.motif);
  }

  function maj(change: (c: FicheJson) => void) {
    setContenu((c) => {
      if (!c) return c;
      const copie = structuredClone(c);
      change(copie);
      return copie;
    });
  }

  function champ(nom: (typeof CHAMPS_INFOS)[number], valeur: string) {
    maj((c) => {
      const nombre = ["portions", "preparation_min", "cuisson_min", "prix"].includes(nom);
      const n = Number(valeur.replace(",", "."));
      c[nom] = nombre ? (Number.isFinite(n) ? n : 0) : valeur;
    });
  }

  function garderIngredient(groupe: number, i: Omit<IngredientEdite, "id"> & { id?: string }) {
    maj((c) => {
      const gs = c.ingredients as unknown as Groupe[];
      const g = gs[groupe];
      if (!g) return;
      if (i.id) {
        const k = g.liste.findIndex((x) => x.id === i.id);
        if (k < 0) return;
        // Rien de l'ancien ingrédient ne reste : un champ vidé (précision, lien au lexique) est vide.
        // L'identifiant sert de lien quand il n'y en a pas : sans lien, il en faut un nouveau, sinon
        // l'ingrédient garderait les allergènes de l'ancien.
        const ancien = g.liste[k];
        const delie = !i.lexique && lexique.some((e) => e.slug === (ancien?.lexique ?? i.id));
        const autres = new Set([...ids, ...lexique.map((e) => e.slug)]);
        const id = delie ? identifiant(i.nom, autres) : i.id;
        g.liste[k] = { ...i, id } as IngredientEdite;
        if (id !== i.id)
          for (const tp of c.temps as unknown as TempsJ[])
            for (const e of tp.etapes) e.texte = renommerDose(e.texte, i.id, id);
      } else {
        const id = identifiant(i.lexique ?? i.nom, new Set(ids));
        g.liste.push({ ...i, id } as IngredientEdite);
      }
    });
    setFeuille(null);
  }

  function retirerIngredient(groupe: number, id: string) {
    maj((c) => {
      const gs = c.ingredients as unknown as Groupe[];
      const g = gs[groupe];
      if (g) g.liste = g.liste.filter((x) => x.id !== id);
      c.ingredients = gs.filter((x) => x.liste.length > 0) as unknown as Json;
      for (const tp of c.temps as unknown as TempsJ[])
        for (const e of tp.etapes) e.texte = renommerDose(e.texte, id, "");
    });
    setFeuille(null);
  }

  function verifierLocalement(c: FicheJson): string[] {
    const { histoire: _h, ...entete } = c;
    void _h;
    const f = schemaFiche.safeParse({ ...entete, statut: "brouillon" });
    if (!f.success)
      return f.error.issues.slice(0, 8).map((i) => `${i.path.join(" › ")}\u202f: ${i.message}`);
    return incoherences(f.data);
  }

  async function allerEnvoi() {
    if (!contenu || !edition) return;
    const p = verifierLocalement(contenu);
    setProblemes(p);
    if (p.length > 0) return;
    setErreurEnvoi("");
    setApercu(null);
    setEcran({ e: "envoi" });
    if (essai) return;
    try {
      const r = await fetch("/api/fiches/apercu", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({ recette: edition.recette, contenu }),
      });
      if (r.ok) setApercu((await r.json()) as typeof apercu);
    } catch {
      // L'aperçu est une aide : l'envoi reste possible, la base reclassera.
    }
  }

  async function accepterRegles(e: FormEvent) {
    e.preventDefault();
    if (!accepte) return setAccepteErreur(true);
    try {
      const r = await fetch("/api/fiches/regles", { method: "POST", credentials: "same-origin" });
      if (!r.ok) throw new Error(String(r.status));
      setCompte((c) => (c ? { ...c, regles: true } : c));
      setEcran({ e: "edition" });
    } catch {
      setEcran({ e: "erreur", quoi: "indisponible" });
    }
  }

  async function publier(e: FormEvent) {
    e.preventDefault();
    if (!contenu || !edition || envoi) return;
    if (motif.trim().length < 5) {
      setErreurEnvoi("motif");
      document.getElementById("motif")?.focus();
      return;
    }
    if (essai) return essai.envoyer(contenu, motif.trim());
    if (!navigator.onLine) return setErreurEnvoi("horsLigne");
    setEnvoi(true);
    setErreurEnvoi("");
    let statut = 0;
    let lu: {
      statut?: string;
      erreur?: string;
      detail?: string;
      problemes?: string[];
      actuelle?: Edition;
    } = {};
    try {
      const r = await fetch("/api/fiches/proposer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify({
          fiche: fiche.id,
          recette: edition.recette,
          base: edition.base,
          contenu,
          motif,
        }),
      });
      statut = r.status;
      lu = (await r.json().catch(() => ({}))) as typeof lu;
    } catch {
      statut = 0;
    }
    setEnvoi(false);
    if (statut === 200) {
      try {
        localStorage.removeItem(cleBrouillon(fiche.id));
      } catch {
        // Rien à faire.
      }
      setEcran({ e: "fini", publie: lu.statut === "published" });
      return;
    }
    if (statut === 409 && lu.actuelle) {
      const { gardes, conflits } = comparerTrois(edition.contenu, contenu, lu.actuelle.contenu);
      setChoix({});
      setEcran({ e: "conflit", actuelle: lu.actuelle, gardes, conflits });
      return;
    }
    if (lu.erreur === "pause" || lu.erreur === "suspendu") {
      setEcran({ e: "ferme", ferme: { pourquoi: lu.erreur, fin: null } });
      return;
    }
    if (lu.erreur === "fiche") setProblemes(lu.problemes ?? []);
    setDetailErreur(lu.detail ?? "");
    setErreurEnvoi(
      statut === 0
        ? navigator.onLine
          ? "indisponible"
          : "horsLigne"
        : lu.erreur === "trop" ||
            lu.erreur === "regles" ||
            lu.erreur === "refuse" ||
            lu.erreur === "motif" ||
            lu.erreur === "fiche"
          ? lu.erreur
          : "indisponible",
    );
  }

  function continuerConflit() {
    if (ecran.e !== "conflit" || !edition || !contenu) return;
    if (ecran.conflits.some((c) => !choix[c.cle])) return setErreurEnvoi("refuse");
    const fusion = fusionner(edition.contenu, contenu, ecran.actuelle.contenu, choix);
    setEdition(ecran.actuelle);
    setContenu(fusion);
    setErreurEnvoi("");
    setEcran({ e: "edition" });
  }

  const libelleChangement = (c: { cle: string; genre: string }) => {
    const [, a, b] = c.cle.split(":");
    if (c.genre === "info") return `${t("elements.info")}\u202f: ${t(`champs.${a}`)}`;
    if (c.genre === "etape") return `${t("elements.etape")} ${a}.${b}`;
    if (c.genre === "temps") return t("temps", { numero: a ?? "" });
    if (c.genre === "etapes") return t("elements.etapes");
    return t(`elements.${c.genre}`);
  };

  // ——— Écrans ———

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

  if (ecran.e === "connexion") {
    const suite = encodeURIComponent(window.location.pathname);
    return (
      <div>
        <h2 ref={titreEcran} tabIndex={-1} className={styles.grandTitre}>
          {t("compteTitre")}
        </h2>
        <p className={styles.sous}>{t("compteTexte")}</p>
        {ecran.profil ? (
          <Link href="/compte/bienvenue" prefetch={false} className={styles.contour}>
            {t("terminerCompte")}
          </Link>
        ) : (
          <div className={styles.pile}>
            <a
              className={styles.contour}
              href={`/api/compte/connexion?fournisseur=google&langue=${langue}&suite=${suite}`}
            >
              {t("google")}
            </a>
            <a
              className={styles.contour}
              href={`/api/compte/connexion?fournisseur=discord&langue=${langue}&suite=${suite}`}
            >
              {t("discord")}
            </a>
            <Link
              href={{ pathname: "/connexion", query: { suite: window.location.pathname } }}
              prefetch={false}
              className={styles.contour}
            >
              {t("email")}
            </Link>
          </div>
        )}
        <p className={styles.aide}>
          {t("erreurVue")} <a href={fiche.signaler}>{t("signalerSansCompte")}</a>.
        </p>
        <p className={styles.aide}>{t("nouveauxComptes")}</p>
      </div>
    );
  }

  if (ecran.e === "regles") {
    const regles = [1, 2, 3] as const;
    return (
      <form onSubmit={(e) => void accepterRegles(e)} noValidate>
        <h2 ref={titreEcran} tabIndex={-1} className={styles.grandTitre}>
          {t("reglesTitre")}
        </h2>
        <p className={styles.sous}>{t("reglesSous")}</p>
        <ol className={styles.regles}>
          {regles.map((n) => (
            <li key={n}>
              <span aria-hidden="true">0{n}</span>
              <div>
                <strong>{t(`regle${n}Titre`)}</strong>
                <p>{t(`regle${n}Texte`)}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className={styles.info}>{t("licence")}</p>
        <label className={styles.case}>
          <input
            type="checkbox"
            checked={accepte}
            onChange={(e) => {
              setAccepte(e.target.checked);
              setAccepteErreur(false);
            }}
            aria-invalid={accepteErreur}
            aria-describedby={accepteErreur ? "accepte-erreur" : undefined}
          />
          <span>{t("accepter")}</span>
        </label>
        {accepteErreur ? (
          <p id="accepte-erreur" className={styles.erreur}>
            {t("accepterRequis")}
          </p>
        ) : null}
        <button type="submit" className={styles.plein}>
          {t("commencer")}
        </button>
      </form>
    );
  }

  if (ecran.e === "fini") {
    return (
      <div role="status">
        <h2 ref={titreEcran} tabIndex={-1} className={styles.grandTitre}>
          {ecran.publie ? t("publie") : t("enRelecture")}
        </h2>
        <p className={styles.sous}>{ecran.publie ? t("publieTexte") : t("enRelectureTexte")}</p>
        {!ecran.publie && <Prevenir />}
        <div className={styles.pile}>
          <a className={styles.contour} href={fiche.adresse}>
            {t("voirFiche")}
          </a>
          <Link href="/participation" prefetch={false} className={styles.lien}>
            {t("voirParticipation")}
          </Link>
        </div>
      </div>
    );
  }

  if (!contenu || !edition) return null;

  if (ecran.e === "ferme") {
    const { pourquoi, fin } = ecran.ferme;
    const garde = liste.length > 0;
    return (
      <div>
        <h2 ref={titreEcran} tabIndex={-1} className={styles.grandTitre}>
          {t(`ferme.${pourquoi}`)}
        </h2>
        <p className={styles.sous}>
          {pourquoi === "pause"
            ? t(garde ? "ferme.pauseGarde" : "ferme.pauseTexte")
            : fin
              ? t("ferme.suspenduFin", {
                  date: new Intl.DateTimeFormat(langue, { dateStyle: "long" }).format(
                    new Date(fin),
                  ),
                })
              : t("ferme.suspenduTexte")}
        </p>
        {pourquoi === "suspendu" ? (
          <Link href="/participation" prefetch={false} className={styles.contour}>
            {t("voirParticipation")}
          </Link>
        ) : null}
        {garde ? (
          <>
            <h3 className={styles.rubrique}>
              {t("ferme.votre")} <span>{t("ferme.pasEnvoyee")}</span>
            </h3>
            <ul className={styles.liste}>
              {liste.map((c) => (
                <li key={c.cle}>
                  <strong>{libelleChangement(c)}</strong>
                  <small>
                    {texteCourt(c.avant) || "—"} → {texteCourt(c.apres) || t("retire")}
                  </small>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        {pourquoi === "pause" ? (
          <div className={styles.info}>
            <p>
              <strong>{t("ferme.risque")}</strong> {t("ferme.risqueTexte")}
            </p>
            <a className={styles.contour} href={fiche.signaler}>
              {t("ferme.signaler")}
            </a>
          </div>
        ) : null}
      </div>
    );
  }

  if (ecran.e === "conflit") {
    return (
      <div>
        <div className={styles.alerte} role="alert">
          <h2 ref={titreEcran} tabIndex={-1} className={styles.titreAlerte}>
            {t("conflitTitre")}
          </h2>
          <p>{t("conflitTexte")}</p>
        </div>
        {ecran.gardes.length > 0 ? (
          <>
            <h3 className={styles.rubrique}>
              {t("gardeTelQuel")} <span>{ecran.gardes.length}</span>
            </h3>
            <ul className={styles.liste}>
              {ecran.gardes.map((g) => (
                <li key={g.cle}>
                  {libelleChangement(g)}&#8239;: {texteCourt(g.apres) || t("retire")}
                  <small>{t("personneAutre")}</small>
                </li>
              ))}
            </ul>
          </>
        ) : null}
        {ecran.conflits.length > 0 ? (
          <>
            <h3 className={styles.rubrique}>
              {t("aChoisir")} <span>{ecran.conflits.length}</span>
            </h3>
            {ecran.conflits.map((c) => (
              <fieldset key={c.cle} className={styles.choix}>
                <legend>{libelleChangement(c)}</legend>
                <label>
                  <input
                    type="radio"
                    name={c.cle}
                    checked={choix[c.cle] === "leur"}
                    onChange={() => setChoix((x) => ({ ...x, [c.cle]: "leur" }))}
                  />
                  <span>{t("laLeur", { texte: texteCourt(c.leur) || t("retire") })}</span>
                </label>
                <label>
                  <input
                    type="radio"
                    name={c.cle}
                    checked={choix[c.cle] === "mienne"}
                    onChange={() => setChoix((x) => ({ ...x, [c.cle]: "mienne" }))}
                  />
                  <span>{t("laVotre", { texte: texteCourt(c.mienne) || t("retire") })}</span>
                </label>
              </fieldset>
            ))}
          </>
        ) : null}
        {erreurEnvoi ? (
          <p className={styles.erreur} role="alert">
            {t("choixRequis")}
          </p>
        ) : null}
        <button type="button" className={styles.plein} onClick={continuerConflit}>
          {t("continuerChoix")}
        </button>
      </div>
    );
  }

  if (ecran.e === "envoi") {
    const raisons = apercu?.categories ?? [];
    const messageErreur =
      erreurEnvoi === "refuse"
        ? t("refuse", { detail: detailErreur })
        : erreurEnvoi === "regles"
          ? t("reglesRequises")
          : erreurEnvoi && erreurEnvoi !== "motif" && erreurEnvoi !== "fiche"
            ? t(erreurEnvoi)
            : "";
    return (
      <form onSubmit={(e) => void publier(e)} noValidate>
        <h2 ref={titreEcran} tabIndex={-1} className={styles.grandTitre}>
          {t("envoyerTitre", { nombre: liste.length })}
        </h2>
        {messageErreur ? (
          <p className={styles.alerte} role="alert">
            {messageErreur}
          </p>
        ) : null}
        {apercu ? (
          raisons.length > 0 ? (
            <div className={styles.avertissement}>
              <p>
                {t("toutAttendra", {
                  raisons: [...new Set(raisons)].map((r) => t(`raisons.${r}`)).join(", "),
                })}
              </p>
              {apercu.alertes.map((a) => (
                <p key={a.code + a.detail}>
                  <strong>{t(`alertes.${a.code}`, { detail: a.detail })}</strong>
                </p>
              ))}
            </div>
          ) : (
            <p className={styles.info}>{t("publieDirect")}</p>
          )
        ) : null}
        <h3 className={styles.rubrique}>
          {t("vosModifications")} <span>{liste.length}</span>
        </h3>
        <ul className={styles.liste}>
          {liste.map((c) => (
            <li key={c.cle}>
              <strong>{libelleChangement(c)}</strong>
              <small>
                {texteCourt(c.avant) || "—"} → {texteCourt(c.apres) || t("retire")}
              </small>
            </li>
          ))}
        </ul>
        <div className={styles.champ}>
          <label htmlFor="motif">{t("motif")}</label>
          <textarea
            id="motif"
            rows={3}
            maxLength={500}
            value={motif}
            onChange={(e) => {
              setMotif(e.target.value);
              if (erreurEnvoi === "motif") setErreurEnvoi("");
            }}
            aria-invalid={erreurEnvoi === "motif"}
            aria-describedby="motif-aide"
          />
          <small id="motif-aide" className={erreurEnvoi === "motif" ? styles.erreur : undefined}>
            {erreurEnvoi === "motif" ? t("motifErreur") : t("motifAide")}
          </small>
        </div>
        {raisons.length > 0 ? <p className={styles.aide}>{t("pasChange")}</p> : null}
        {problemes.length > 0 ? (
          <ul className={styles.problemes} role="alert">
            {problemes.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        ) : null}
        <div className={styles.pied}>
          {essai ? null : <p className={styles.aide}>{t("signature")}</p>}
          <div className={styles.boutons}>
            <button
              type="button"
              className={styles.contour}
              onClick={() => setEcran({ e: "edition" })}
            >
              {t("retour")}
            </button>
            <button type="submit" className={styles.plein} disabled={envoi} aria-busy={envoi}>
              {envoi
                ? t("envoi")
                : erreurEnvoi === "horsLigne" || erreurEnvoi === "indisponible"
                  ? t("reessayerEnvoi")
                  : t(essai ? "envoyerEssai" : "publier")}
            </button>
          </div>
        </div>
      </form>
    );
  }

  // ——— Éditeur (C2) ———
  const titre = typeof contenu.titre === "string" ? contenu.titre : fiche.titre;
  const ingredientOuvert =
    feuille && feuille.id
      ? (groupes[feuille.groupe]?.liste.find((i) => i.id === feuille.id) ?? null)
      : null;

  const infos = (
    <div>
      <div className={styles.champ}>
        <label htmlFor="champ-titre">{t("champTitre")}</label>
        <input
          id="champ-titre"
          value={String(contenu.titre ?? "")}
          maxLength={300}
          onChange={(e) => champ("titre", e.target.value)}
        />
      </div>
      <div className={styles.champ}>
        <label htmlFor="champ-accroche">{t("champAccroche")}</label>
        <textarea
          id="champ-accroche"
          rows={3}
          value={String(contenu.accroche ?? "")}
          maxLength={300}
          onChange={(e) => champ("accroche", e.target.value)}
        />
      </div>
      <div className={styles.trois}>
        {(["portions", "preparation_min", "cuisson_min"] as const).map((c) => (
          <div key={c} className={styles.champ}>
            <label htmlFor={`champ-${c}`}>
              {t(
                c === "portions"
                  ? "champPortions"
                  : c === "preparation_min"
                    ? "champPreparation"
                    : "champCuisson",
              )}
            </label>
            <input
              id={`champ-${c}`}
              inputMode="numeric"
              value={String(contenu[c] ?? "")}
              onChange={(e) => champ(c, e.target.value)}
            />
          </div>
        ))}
      </div>
      <div className={styles.deux}>
        <div className={styles.champ}>
          <label htmlFor="champ-niveau">{t("champNiveau")}</label>
          <select
            id="champ-niveau"
            value={String(contenu.niveau)}
            onChange={(e) => champ("niveau", e.target.value)}
          >
            {(["facile", "moyen", "difficile"] as const).map((n) => (
              <option key={n} value={n}>
                {t(`niveaux.${n}`)}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.champ}>
          <label htmlFor="champ-prix">{t("champPrix")}</label>
          <select
            id="champ-prix"
            value={String(contenu.prix)}
            onChange={(e) => champ("prix", e.target.value)}
          >
            {(["1", "2", "3"] as const).map((n) => (
              <option key={n} value={n}>
                {t(`prix.${n}`)}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );

  const ingredients = (
    <div>
      {groupes.map((g, gi) => (
        <section key={gi} aria-labelledby={`groupe-${gi}`}>
          <div className={styles.champ}>
            <label htmlFor={`groupe-${gi}`} className={styles.rubriqueChamp}>
              {t("groupe")}
            </label>
            <input
              id={`groupe-${gi}`}
              value={g.groupe}
              maxLength={300}
              onChange={(e) =>
                maj((c) => ((c.ingredients as unknown as Groupe[])[gi]!.groupe = e.target.value))
              }
            />
          </div>
          <ul className={styles.ingredients}>
            {g.liste.map((i) => {
              const d = doseAffichee(
                { ...i, regle: "cuisine" } as Parameters<typeof doseAffichee>[0],
                1,
                langue,
              );
              const ancien = avant.get(i.id);
              const etat = !ancien
                ? "nouveau"
                : JSON.stringify(ancien) !== JSON.stringify(i)
                  ? "modifie"
                  : "";
              const lien = lexique.find((e) => e.slug === (i.lexique ?? i.id));
              return (
                <li key={i.id} data-etat={etat || undefined}>
                  <span className={styles.dose}>{d.quantite}</span>
                  <span className={styles.nomIngredient}>
                    {i.nom}
                    <small>{lien ? t("lexique", { nom: lien.nom }) : t("horsLexique")}</small>
                    {etat ? <small className={styles.marque}>{t(etat)}</small> : null}
                  </span>
                  <button
                    type="button"
                    className={styles.crayon}
                    aria-label={t("modifierIngredient", { nom: i.nom })}
                    onClick={() => setFeuille({ groupe: gi, id: i.id })}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            className={styles.ajouter}
            onClick={() => setFeuille({ groupe: gi, id: null })}
          >
            + {t("ajouterIngredient")}
          </button>
        </section>
      ))}
    </div>
  );

  const debuts = temps.map((_, i) => temps.slice(0, i).reduce((n, tp) => n + tp.etapes.length, 0));
  const etapes = (
    <div>
      <p className={styles.aide}>{t("doses", { ids: ids.map((id) => `{${id}}`).join(", ") })}</p>
      {temps.map((tp, ti) => {
        const debut = debuts[ti] ?? 0;
        return (
          <section key={ti} className={styles.temps}>
            <h3 className={styles.rubrique}>{t("temps", { numero: ti + 1 })}</h3>
            <div className={styles.deux}>
              <div className={styles.champ}>
                <label htmlFor={`temps-${ti}`}>{t("titreTemps")}</label>
                <input
                  id={`temps-${ti}`}
                  value={tp.titre}
                  maxLength={300}
                  onChange={(e) =>
                    maj((c) => ((c.temps as unknown as TempsJ[])[ti]!.titre = e.target.value))
                  }
                />
              </div>
              <div className={styles.champ}>
                <label htmlFor={`temps-${ti}-duree`}>{t("dureeTemps")}</label>
                <input
                  id={`temps-${ti}-duree`}
                  inputMode="numeric"
                  value={String(tp.duree_min)}
                  onChange={(e) =>
                    maj(
                      (c) =>
                        ((c.temps as unknown as TempsJ[])[ti]!.duree_min =
                          Number(e.target.value) || 0),
                    )
                  }
                />
              </div>
            </div>
            {tp.etapes.map((et, ei) => {
              const n = debut + ei + 1;
              return (
                <div key={ei} className={styles.etape}>
                  <div className={styles.champ}>
                    <label htmlFor={`etape-${ti}-${ei}`}>{t("etape", { numero: n })}</label>
                    <textarea
                      id={`etape-${ti}-${ei}`}
                      rows={3}
                      maxLength={1000}
                      value={et.texte}
                      onChange={(e) =>
                        maj(
                          (c) =>
                            ((c.temps as unknown as TempsJ[])[ti]!.etapes[ei]!.texte =
                              e.target.value),
                        )
                      }
                    />
                  </div>
                  <div className={styles.ligneEtape}>
                    <div className={styles.champ}>
                      <label htmlFor={`etape-${ti}-${ei}-duree`}>{t("dureeEtape")}</label>
                      <input
                        id={`etape-${ti}-${ei}-duree`}
                        inputMode="numeric"
                        value={et.duree_min === undefined ? "" : String(et.duree_min)}
                        onChange={(e) =>
                          maj((c) => {
                            const cible = (c.temps as unknown as TempsJ[])[ti]!.etapes[ei]!;
                            const v = e.target.value.trim();
                            if (v === "") delete cible.duree_min;
                            else cible.duree_min = Number(v) || 0;
                          })
                        }
                      />
                    </div>
                    <button
                      type="button"
                      className={styles.lienDanger}
                      aria-label={t("retirerEtape", { numero: n })}
                      onClick={() =>
                        maj((c) => {
                          const tt = c.temps as unknown as TempsJ[];
                          tt[ti]!.etapes.splice(ei, 1);
                          c.temps = tt.filter((x) => x.etapes.length > 0) as unknown as Json;
                        })
                      }
                    >
                      {t("retirer")}
                    </button>
                  </div>
                </div>
              );
            })}
            <button
              type="button"
              className={styles.ajouter}
              onClick={() =>
                maj((c) => (c.temps as unknown as TempsJ[])[ti]!.etapes.push({ texte: "" }))
              }
            >
              + {t("ajouterEtape")}
            </button>
          </section>
        );
      })}
    </div>
  );

  const sourcesVue = (
    <div>
      {sources.map((s, si) => (
        <fieldset key={si} className={styles.source}>
          <legend className={styles.rubrique}>{t("source", { numero: si + 1 })}</legend>
          {(["titre", "auteur", "url"] as const).map((c) => (
            <div key={c} className={styles.champ}>
              <label htmlFor={`source-${si}-${c}`}>
                {t(c === "titre" ? "sourceTitre" : c === "auteur" ? "sourceAuteur" : "sourceUrl")}
              </label>
              <input
                id={`source-${si}-${c}`}
                value={s[c]}
                type={c === "url" ? "url" : "text"}
                maxLength={c === "url" ? 500 : 300}
                onChange={(e) =>
                  maj((x) => ((x.sources as unknown as SourceJ[])[si]![c] = e.target.value))
                }
              />
            </div>
          ))}
          <div className={styles.deux}>
            <div className={styles.champ}>
              <label htmlFor={`source-${si}-niveau`}>{t("sourceNiveau")}</label>
              <select
                id={`source-${si}-niveau`}
                value={s.niveau}
                onChange={(e) =>
                  maj(
                    (x) =>
                      ((x.sources as unknown as SourceJ[])[si]!.niveau = e.target
                        .value as SourceJ["niveau"]),
                  )
                }
              >
                {(["A", "B", "C"] as const).map((n) => (
                  <option key={n} value={n}>
                    {t(`niveauxSource.${n}`)}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.champ}>
              <label htmlFor={`source-${si}-date`}>{t("sourceDate")}</label>
              <input
                id={`source-${si}-date`}
                type="date"
                value={s.consulte_le}
                onChange={(e) =>
                  maj(
                    (x) => ((x.sources as unknown as SourceJ[])[si]!.consulte_le = e.target.value),
                  )
                }
              />
            </div>
          </div>
          <button
            type="button"
            className={styles.lienDanger}
            aria-label={t("retirerSource", { numero: si + 1 })}
            onClick={() =>
              maj(
                (x) =>
                  (x.sources = (x.sources as unknown as SourceJ[]).filter(
                    (_, k) => k !== si,
                  ) as unknown as Json),
              )
            }
          >
            {t("retirer")}
          </button>
        </fieldset>
      ))}
      <button
        type="button"
        className={styles.ajouter}
        onClick={() =>
          maj((x) =>
            (x.sources as unknown as SourceJ[]).push({
              titre: "",
              auteur: "",
              url: "https://",
              niveau: "B",
              consulte_le: new Date().toISOString().slice(0, 10),
            }),
          )
        }
      >
        + {t("ajouterSource")}
      </button>
    </div>
  );

  return (
    <div>
      <p className={styles.meta}>{t("version", { titre, numero: edition.versions })}</p>
      <h2 ref={titreEcran} tabIndex={-1} className={styles.cache}>
        {t("titre")}
      </h2>
      {retrouve ? (
        <div className={styles.info} role="status">
          <p>
            {t("brouillonRetrouve", {
              date: new Intl.DateTimeFormat(langue, {
                dateStyle: "medium",
                timeStyle: "short",
              }).format(new Date(retrouve.le)),
            })}{" "}
            <button type="button" className={styles.lien} onClick={() => reprendre(retrouve)}>
              {t("reprendre")}
            </button>{" "}
            ·{" "}
            <button
              type="button"
              className={styles.lien}
              onClick={() => setRetrouves((r) => r.slice(1))}
            >
              {t("jeter")}
            </button>
          </p>
        </div>
      ) : null}
      <Onglets
        libelle={t("onglets")}
        initial="ingredients"
        onglets={[
          { id: "infos", titre: t("infos"), contenu: infos },
          { id: "ingredients", titre: t("ingredients"), contenu: ingredients },
          { id: "etapes", titre: t("etapes"), contenu: etapes },
          { id: "sources", titre: t("sources"), contenu: sourcesVue },
        ]}
      />
      {problemes.length > 0 ? (
        <div className={styles.alerte} role="alert">
          <p>
            <strong>{t("aCorriger")}</strong>
          </p>
          <ul className={styles.problemes}>
            {problemes.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <div className={styles.barre}>
        <p className={styles.aide}>
          {t("nbModifications", { nombre: liste.length })}
          {liste.length > 0 && garde ? ` · ${t("brouillonGarde")}` : ""}
        </p>
        <button
          type="button"
          className={styles.plein}
          disabled={liste.length === 0}
          onClick={() => void allerEnvoi()}
        >
          {t(essai ? "essaiSuite" : "publierSuite")}
        </button>
      </div>
      <FeuilleIngredient
        ouvert={feuille !== null}
        ingredient={ingredientOuvert}
        lexique={lexique}
        onGarder={(i) => feuille && garderIngredient(feuille.groupe, i)}
        onRetirer={feuille?.id ? () => retirerIngredient(feuille.groupe, feuille.id!) : undefined}
        onFermer={() => setFeuille(null)}
      />
      {compte?.nouveau ? <p className={styles.aide}>{t("nouveauxComptes")}</p> : null}
    </div>
  );
}
