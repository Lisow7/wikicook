"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { getPathname, Link } from "@/i18n/navigation";
import { regionParId } from "@/lib/contenu/regions";
import { envoyer } from "@/lib/compte/client";
import { quantiteExacte } from "@/lib/domain/doses";
import type { Changement, Json } from "@/lib/domain/edition";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./relecture.module.css";
import { grandEcran, useTouches } from "./useTouches";

/**
 * Espace relecteur (planches J5 D1-D4 et F12 E2) : la file, une proposition à la fois, les
 * signalements. Dès 900 px, la file reste à gauche et ce qu'on relit s'ouvre à droite.
 */

interface Proposition {
  id: string;
  region: string;
  slug: string;
  titre: string;
  auteur: string;
  auteur_n: number;
  motif: string;
  categories: string[];
  alertes: { code: string; detail: string }[];
  urgence: number;
  statut: string;
  cree_le: string;
  a_jour: boolean;
  a_moi: boolean;
  changements: Changement[];
}

interface Signalement {
  id: string;
  numero: number;
  code: string;
  genre: "error" | "illegal";
  region: string | null;
  slug: string | null;
  titre: string | null;
  cible: string;
  type: string;
  ecrit: string | null;
  juste: string | null;
  comment: string[];
  explication: string | null;
  nom: string | null;
  email: string | null;
  bandeau: boolean;
  statut: "received" | "in_progress" | "fixed" | "refused";
  reponse: string | null;
  cree_le: string;
}

interface File {
  propositions: Proposition[];
  signalements: Signalement[];
  bilan: { validees: number; demandes: number; refusees: number } | null;
}

type Ecran =
  | { e: "chargement" }
  | { e: "erreur"; quoi: "indisponible" | "connexion" | "role" }
  | { e: "file" }
  | { e: "proposition"; id: string }
  | { e: "signalement"; id: string };

const MOTIFS = ["source", "contredit", "sante", "copie", "pub", "autre"] as const;
const STATUTS = ["received", "in_progress", "fixed", "refused"] as const;

function texteCourt(v: Json | undefined, langue: "fr" | "en"): string {
  if (v === undefined || v === null) return "";
  if (typeof v !== "object") return String(v);
  if (Array.isArray(v)) return v.map((x) => texteCourt(x, langue)).join(", ");
  if (typeof v.texte === "string") return v.texte;
  if (typeof v.nom === "string") {
    const dose =
      typeof v.quantite === "number"
        ? quantiteExacte(v.quantite, String(v.unite ?? ""), langue)
        : "";
    return `${dose} ${v.nom}`.trim();
  }
  if (typeof v.titre === "string") return v.titre;
  return JSON.stringify(v);
}

export function Relecture({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("Relecture");
  const tm = useTranslations("Modifier");
  const tp = useTranslations("Participation");
  const ts = useTranslations("Signaler");
  const [ecran, setEcran] = useState<Ecran>({ e: "chargement" });
  const [file, setFile] = useState<File | null>(null);
  const [annonce, setAnnonce] = useState("");
  const [erreur, setErreur] = useState("");
  const [envoi, setEnvoi] = useState(false);
  const [coches, setCoches] = useState<boolean[]>([false, false, false]);
  const [feuille, setFeuille] = useState<"asked" | "refused" | null>(null);
  const [motif, setMotif] = useState<(typeof MOTIFS)[number] | null>(null);
  const [message, setMessage] = useState("");
  const [messageErreur, setMessageErreur] = useState(false);
  const [statut, setStatut] = useState<Signalement["statut"]>("received");
  const [reponse, setReponse] = useState("");
  const [bandeau, setBandeau] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const dialogue = useRef<HTMLDialogElement>(null);
  const zone = useRef<HTMLDivElement>(null);
  const boutonValider = useRef<HTMLButtonElement>(null);
  const date = new Intl.DateTimeFormat(langue, { dateStyle: "medium", timeStyle: "short" });

  const ouvrir = useCallback((p: Proposition) => {
    setCoches([false, false, false]);
    setErreur("");
    setEcran({ e: "proposition", id: p.id });
  }, []);

  const ouvrirSignalement = useCallback((s: Signalement) => {
    setStatut(s.statut === "received" ? "in_progress" : s.statut);
    setReponse(s.reponse ?? "");
    setBandeau(s.bandeau);
    setErreur("");
    setEcran({ e: "signalement", id: s.id });
  }, []);

  /** La file ; sur grand écran, sa première ligne s'ouvre à droite, sans attendre un clic. */
  const montrerLaFile = useCallback(
    ({ propositions, signalements }: File) => {
      const [p] = propositions;
      const [s] = signalements;
      if (grandEcran() && p) ouvrir(p);
      else if (grandEcran() && s) ouvrirSignalement(s);
      else setEcran({ e: "file" });
    },
    [ouvrir, ouvrirSignalement],
  );

  const charger = useCallback(async () => {
    setEcran({ e: "chargement" });
    try {
      const reponse = await fetch("/api/relecture", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (reponse.status === 401) return setEcran({ e: "erreur", quoi: "connexion" });
      if (reponse.status === 403) return setEcran({ e: "erreur", quoi: "role" });
      if (!reponse.ok) throw new Error(String(reponse.status));
      const lue = (await reponse.json()) as File;
      setFile(lue);
      montrerLaFile(lue);
    } catch {
      setEcran({ e: "erreur", quoi: "indisponible" });
    }
  }, [montrerLaFile]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture au chargement
    void charger();
  }, [charger]);

  useEffect(() => {
    if (ecran.e !== "chargement") titre.current?.focus();
  }, [ecran]);

  useEffect(() => {
    const d = dialogue.current;
    if (!d) return;
    if (feuille && !d.open) d.showModal();
    if (!feuille && d.open) d.close();
  }, [feuille]);

  const adresseFiche = (region: string | null, slug: string | null) => {
    const reg = region ? regionParId(region) : undefined;
    if (!reg || !slug) return null;
    return getPathname({
      locale: langue,
      href: { pathname: "/recettes/[region]/[slug]", params: { region: reg[langue].slug, slug } },
    });
  };

  const ou = (cible: string): string => {
    const [genre, a = "", b = ""] = cible.split(":");
    if (genre === "etape") return tp("cibles.etape", { temps: a, etape: b });
    if (genre === "ingredient") return tp("cibles.ingredient", { nom: a.replace(/-/g, " ") });
    const connus = ["entete", "temps", "sources", "photo", "page", "autre"];
    return connus.includes(genre ?? "") ? tp(`cibles.${genre}`) : cible;
  };

  const libelleChangement = (c: Changement) => {
    const [, a, b] = c.cle.split(":");
    if (c.genre === "info") return `${tm("elements.info")}\u202f: ${tm(`champs.${a}`)}`;
    if (c.genre === "etape") return `${tm("elements.etape")} ${a}.${b}`;
    if (c.genre === "temps") return tm("temps", { numero: a ?? "" });
    if (c.genre === "ingredient") return `${tm("elements.ingredient")} · ${a ?? ""}`;
    return tm(`elements.${c.genre}`);
  };

  function ouvrirFeuille(decision: "asked" | "refused") {
    setFeuille(decision);
    setMotif(null);
    setMessage("");
    setMessageErreur(false);
  }

  function suite(idTraite: string, texte: string) {
    setAnnonce(texte);
    const reste = (file?.propositions ?? []).filter((p) => p.id !== idTraite);
    setFile((f) =>
      f ? { ...f, propositions: f.propositions.filter((p) => p.id !== idTraite) } : f,
    );
    if (reste[0]) ouvrir(reste[0]);
    else if (file) montrerLaFile({ ...file, propositions: [] });
  }

  async function decider(p: Proposition, decision: "validated" | "asked" | "refused") {
    if (envoi) return;
    const texte = message.trim();
    if (decision !== "validated" && texte.length < 3) return setMessageErreur(true);
    setEnvoi(true);
    setErreur("");
    const lu = await envoyer("/api/relecture/proposition", {
      id: p.id,
      decision,
      ...(decision === "validated" ? {} : { motif: texte }),
    });
    setEnvoi(false);
    if (lu.statut === 200) {
      setFeuille(null);
      if (file?.bilan) {
        const cle =
          decision === "validated" ? "validees" : decision === "asked" ? "demandes" : "refusees";
        setFile((f) =>
          f && f.bilan ? { ...f, bilan: { ...f.bilan, [cle]: f.bilan[cle] + 1 } } : f,
        );
      }
      suite(
        p.id,
        t(decision === "validated" ? "validee" : decision === "asked" ? "demandee" : "refusee"),
      );
      return;
    }
    setFeuille(null);
    if (lu.statut === 404) return suite(p.id, t("dejaTraitee"));
    setErreur(
      lu.statut === 409
        ? t("conflit")
        : lu.statut === 403
          ? t("refusAuto")
          : lu.statut === 401
            ? t("connexion")
            : t("indisponible"),
    );
  }

  async function enregistrer(e: FormEvent, s: Signalement) {
    e.preventDefault();
    if (envoi) return;
    const texte = reponse.trim();
    const motive = statut === "refused" || (s.genre === "illegal" && statut === "fixed");
    if (motive && texte.length < 3) return setErreur(t("reponseRequise"));
    setEnvoi(true);
    setErreur("");
    const lu = await envoyer("/api/relecture/signalement", {
      id: s.id,
      statut,
      ...(texte ? { reponse: texte } : {}),
      ...(bandeau !== s.bandeau ? { bandeau } : {}),
    });
    setEnvoi(false);
    if (lu.statut !== 200) {
      setErreur(lu.erreur === "reponse" ? t("reponseRequise") : t("indisponible"));
      return;
    }
    setAnnonce(t("enregistre"));
    if (!file) return;
    const fini = statut === "fixed" || statut === "refused";
    const suivante: File = {
      ...file,
      signalements: fini
        ? file.signalements.filter((x) => x.id !== s.id)
        : file.signalements.map((x) =>
            x.id === s.id ? { ...x, statut, reponse: texte || x.reponse, bandeau } : x,
          ),
    };
    setFile(suivante);
    // Pris en charge : il reste ouvert à droite, sa ligne à gauche a changé de statut.
    if (fini || !grandEcran()) montrerLaFile(suivante);
  }

  const ouvert = ecran.e === "proposition" || ecran.e === "signalement" ? ecran.id : null;

  /** Ligne suivante ou précédente de la file, signalements compris (touches J et K). */
  function changerDeLigne(pas: 1 | -1) {
    const lignes = [
      ...(file?.propositions ?? []).map((p) => ({ id: p.id, ouvrir: () => ouvrir(p) })),
      ...(file?.signalements ?? []).map((s) => ({ id: s.id, ouvrir: () => ouvrirSignalement(s) })),
    ];
    const ici = lignes.findIndex((l) => l.id === ouvert);
    lignes[ici < 0 ? 0 : ici + pas]?.ouvrir();
  }

  const enProposition = ecran.e === "proposition";
  const touches = useTouches(zone, {
    j: () => changerDeLigne(1),
    k: () => changerDeLigne(-1),
    // Valider publie : la touche place sur le bouton, Entrée confirme.
    v: enProposition && (() => boutonValider.current?.focus()),
    d: enProposition && (() => ouvrirFeuille("asked")),
    r: enProposition && (() => ouvrirFeuille("refused")),
  });
  const lettre = (l: string) => (touches ? <kbd aria-hidden="true">{l}</kbd> : null);

  const zoneAnnonce = (
    <p className={styles.cache} role="status">
      {annonce}
    </p>
  );

  // ——— Chargement et erreurs (D4) ———
  if (ecran.e === "chargement") {
    return (
      <p className={styles.chargement} aria-busy="true">
        {t("chargement")}
      </p>
    );
  }
  if (ecran.e === "erreur") {
    return (
      <div className={r.etroit}>
        <p className={styles.alerte} role="alert">
          {t(ecran.quoi)}
        </p>
        {ecran.quoi === "indisponible" ? (
          <button type="button" className={styles.contour} onClick={() => void charger()}>
            {t("reessayer")}
          </button>
        ) : ecran.quoi === "connexion" ? (
          <Link href="/connexion" prefetch={false} className={styles.contour}>
            {t("seConnecter")}
          </Link>
        ) : null}
      </div>
    );
  }
  if (!file) return null;

  const { propositions: props, signalements } = file;
  const urgents = props.filter((p) => p.urgence === 1).length;

  // ——— Une proposition (D2-D3) ———
  function vueProposition(id: string) {
    const i = props.findIndex((p) => p.id === id);
    const p = props[i];
    if (!p) return null;
    const genres = [...new Set(p.changements.map((c) => tm(`elements.${c.genre}`)))];
    const fiche = adresseFiche(p.region, p.slug);
    return (
      <div>
        <p className={styles.meta}>
          {p.urgence === 1
            ? t("positionUrgent", { n: i + 1, total: props.length })
            : t("position", { n: i + 1, total: props.length })}
        </p>
        <h2 ref={titre} tabIndex={-1} className={styles.grandTitre}>
          {p.titre} · {genres.join(", ").toLowerCase()}
        </h2>
        <p className={styles.sous}>
          {t("rang", {
            auteur: p.auteur,
            date: date.format(new Date(p.cree_le)),
            rang: p.auteur_n,
          })}
        </p>
        {p.a_moi ? <p className={styles.info}>{t("aMoi")}</p> : null}
        {!p.a_jour ? <p className={styles.avertissement}>{t("pasAJour")}</p> : null}
        {erreur ? (
          <p className={styles.alerte} role="alert">
            {erreur}
          </p>
        ) : null}
        <ul className={r.changements}>
          {p.changements.map((c) => (
            <li key={c.cle}>
              <strong>{libelleChangement(c)}</strong>
              <div className={r.avantApres}>
                <div data-cote="avant">
                  <span>{t("avant")}</span>
                  {texteCourt(c.avant, langue) || t("ajoute")}
                </div>
                <div data-cote="apres">
                  <span>{t("apres")}</span>
                  {texteCourt(c.apres, langue) || t("retire")}
                </div>
              </div>
            </li>
          ))}
        </ul>
        <p className={r.motif}>{t("motifAuteur", { motif: p.motif })}</p>
        <h3 className={styles.rubrique}>{t("controles")}</h3>
        {p.alertes.length > 0 ? (
          <div className={styles.alerte}>
            {p.alertes.map((a) => (
              <p key={a.code + a.detail}>{tm(`alertes.${a.code}`, { detail: a.detail })}</p>
            ))}
          </div>
        ) : (
          <p className={styles.aide}>{t("aucuneAlerte")}</p>
        )}
        {p.categories.length > 0 ? (
          <p className={styles.aide}>
            {t("raisons", {
              raisons: [...new Set(p.categories)].map((c) => tm(`raisons.${c}`)).join(", "),
            })}
          </p>
        ) : null}
        <h3 className={styles.rubrique}>{t("aVerifier")}</h3>
        {[1, 2, 3].map((n, k) => (
          <label key={n} className={styles.case}>
            <input
              type="checkbox"
              checked={coches[k] ?? false}
              onChange={(e) => setCoches((c) => c.map((x, j) => (j === k ? e.target.checked : x)))}
            />
            <span>{t(`verif${n}`)}</span>
          </label>
        ))}
        <p className={styles.aide}>{t("verifAide")}</p>
        <div className={styles.pied}>
          {fiche ? (
            <a className={styles.lien} href={fiche} target="_blank" rel="noopener">
              {t("voirFiche")}
            </a>
          ) : null}
          <button
            type="button"
            className={`${styles.lien} ${r.retour}`}
            onClick={() => setEcran({ e: "file" })}
          >
            {t("retourFile")}
          </button>
        </div>
        <div className={r.decisions}>
          <button
            type="button"
            className={styles.contour}
            aria-keyshortcuts={touches ? "R" : undefined}
            onClick={() => ouvrirFeuille("refused")}
          >
            {t("refuser")}
            {lettre("R")}
          </button>
          <button
            type="button"
            className={styles.contour}
            aria-keyshortcuts={touches ? "D" : undefined}
            onClick={() => ouvrirFeuille("asked")}
          >
            {t("demander")}
            {lettre("D")}
          </button>
          <button
            ref={boutonValider}
            type="button"
            aria-keyshortcuts={touches ? "V" : undefined}
            className={styles.plein}
            disabled={envoi}
            aria-busy={envoi}
            onClick={() => void decider(p, "validated")}
          >
            {envoi ? t("envoi") : t("valider")}
            {lettre("V")}
          </button>
        </div>
        <dialog
          ref={dialogue}
          className={styles.feuille}
          aria-labelledby="titre-pourquoi"
          onClose={() => setFeuille(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (feuille) void decider(p, feuille);
            }}
            noValidate
          >
            <h2 id="titre-pourquoi" className={styles.titreFeuille}>
              {t("pourquoi")}
            </h2>
            <fieldset className={r.onglets}>
              <legend className={styles.cache}>{t("pourquoi")}</legend>
              {(["asked", "refused"] as const).map((d) => (
                <label key={d} data-actif={feuille === d || undefined}>
                  <input
                    type="radio"
                    name="decision"
                    checked={feuille === d}
                    onChange={() => setFeuille(d)}
                  />
                  {d === "asked" ? t("demanderPrecision") : t("refuserOnglet")}
                </label>
              ))}
            </fieldset>
            <fieldset className={r.puces}>
              <legend className={styles.cache}>{t("pourquoi")}</legend>
              {MOTIFS.map((m) => (
                <label key={m} data-actif={motif === m || undefined}>
                  <input
                    type="radio"
                    name="motif"
                    checked={motif === m}
                    onChange={() => {
                      setMotif(m);
                      setMessage(t(`messagesTypes.${m}`));
                      setMessageErreur(false);
                    }}
                  />
                  {t(`motifs.${m}`)}
                </label>
              ))}
            </fieldset>
            <div className={styles.champ}>
              <label htmlFor="message-auteur">
                {t("messageAuteur")} <small className={r.discret}>{t("prerempli")}</small>
              </label>
              <textarea
                id="message-auteur"
                rows={4}
                maxLength={1000}
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  setMessageErreur(false);
                }}
                aria-invalid={messageErreur}
                aria-describedby="message-aide"
              />
              <small id="message-aide" className={messageErreur ? styles.erreur : undefined}>
                {messageErreur ? t("messageRequis") : t("aideDecision")}
              </small>
            </div>
            <div className={styles.boutons}>
              <button type="button" className={styles.contour} onClick={() => setFeuille(null)}>
                {t("annuler")}
              </button>
              <button type="submit" className={styles.plein} disabled={envoi} aria-busy={envoi}>
                {feuille === "refused" ? t("refuserAvec") : t("demanderAvec")}
              </button>
            </div>
          </form>
        </dialog>
      </div>
    );
  }

  // ——— Un signalement ———
  function vueSignalement(id: string) {
    const s = signalements.find((x) => x.id === id);
    if (!s) return null;
    const fiche = adresseFiche(s.region, s.slug);
    const type = s.genre === "error" ? ts(`typesErreur.${s.type}`) : ts(`typesIllicite.${s.type}`);
    return (
      <form onSubmit={(e) => void enregistrer(e, s)} noValidate>
        <p className={styles.meta}>
          {t("signalement", { numero: String(s.numero).padStart(4, "0") })} ·{" "}
          {t("code", { code: s.code })} · {date.format(new Date(s.cree_le))}
        </p>
        <h2 ref={titre} tabIndex={-1} className={styles.grandTitre}>
          {s.titre ?? tp("page")} · {ou(s.cible)}
        </h2>
        <p className={styles.sous}>
          {s.genre === "illegal" ? `${tp("illicite")} · ${type}` : type}
        </p>
        {erreur ? (
          <p className={styles.alerte} role="alert">
            {erreur}
          </p>
        ) : null}
        <ul className={styles.liste}>
          {s.ecrit ? <li>{t("ecrit", { texte: s.ecrit })}</li> : null}
          {s.juste ? <li>{t("juste", { texte: s.juste })}</li> : null}
          {s.comment.length > 0 ? (
            <li>{t("comment", { liste: s.comment.map((c) => ts(`comments.${c}`)).join(", ") })}</li>
          ) : null}
          {s.explication ? <li>{t("explication", { texte: s.explication })}</li> : null}
          {s.nom && s.email ? (
            <li>
              {t("nomEmail", { nom: s.nom, email: s.email })}
              <small>{t("nomEmailAide")}</small>
            </li>
          ) : null}
        </ul>
        {fiche ? (
          <a className={styles.lien} href={fiche} target="_blank" rel="noopener">
            {t("voirFiche")}
          </a>
        ) : null}
        <fieldset className={styles.choix}>
          <legend>{t("statut")}</legend>
          {STATUTS.map((st) => (
            <label key={st}>
              <input
                type="radio"
                name="statut"
                checked={statut === st}
                onChange={() => {
                  setStatut(st);
                  setErreur("");
                }}
              />
              <span>{tp(`statuts.${st}`)}</span>
            </label>
          ))}
        </fieldset>
        <div className={styles.champ}>
          <label htmlFor="reponse">{t("reponse")}</label>
          <textarea
            id="reponse"
            rows={3}
            maxLength={1000}
            value={reponse}
            onChange={(e) => {
              setReponse(e.target.value);
              setErreur("");
            }}
            aria-describedby="reponse-aide"
          />
          <small id="reponse-aide">{t("reponseAide")}</small>
        </div>
        {s.genre === "error" && s.type === "allergene" && fiche ? (
          <>
            <label className={styles.case}>
              <input
                type="checkbox"
                checked={bandeau}
                onChange={(e) => setBandeau(e.target.checked)}
              />
              <span>{t("bandeau")}</span>
            </label>
            <p className={styles.aide}>{t("bandeauAide")}</p>
          </>
        ) : null}
        <div className={styles.boutons}>
          <button
            type="button"
            className={`${styles.contour} ${r.retour}`}
            onClick={() => setEcran({ e: "file" })}
          >
            {t("retourFile")}
          </button>
          <button type="submit" className={styles.plein} disabled={envoi} aria-busy={envoi}>
            {envoi ? t("envoi") : t("enregistrer")}
          </button>
        </div>
      </form>
    );
  }

  // ——— La file (D1), ou « Tout est relu » (D4) ———
  if (props.length === 0 && signalements.length === 0) {
    const b = file.bilan ?? { validees: 0, demandes: 0, refusees: 0 };
    return (
      <div className={r.etroit}>
        {zoneAnnonce}
        <svg
          className={r.coche}
          aria-hidden="true"
          width="64"
          height="64"
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="32" cy="32" r="30" />
          <path d="m21 33 8 8 15-17" />
        </svg>
        <h2 ref={titre} tabIndex={-1} className={styles.grandTitre}>
          {t("toutRelu")}
        </h2>
        <p className={styles.sous}>{t("toutReluTexte")}</p>
        <dl className={r.cases}>
          <div>
            <dt>{t("validees", { n: b.validees })}</dt>
            <dd>{b.validees}</dd>
          </div>
          <div>
            <dt>{t("demandes", { n: b.demandes })}</dt>
            <dd>{b.demandes}</dd>
          </div>
          <div>
            <dt>{t("refusees", { n: b.refusees })}</dt>
            <dd>{b.refusees}</dd>
          </div>
        </dl>
      </div>
    );
  }

  const groupes = [1, 2, 3, 4]
    .map((u) => ({ u, liste: props.filter((p) => p.urgence === u) }))
    .filter((g) => g.liste.length > 0);
  const premiere = props.find((p) => p.urgence === 1) ?? props[0];

  return (
    <div ref={zone} className={r.cadre} data-ouvert={ouvert !== null || undefined}>
      {zoneAnnonce}
      <div className={r.cote}>
        <div className={r.depart}>
          <h2 ref={ouvert ? undefined : titre} tabIndex={-1} className={styles.meta}>
            {t("espace")}
          </h2>
          <dl className={r.cases}>
            <div data-urgent={urgents > 0 || undefined}>
              <dt>{t("urgent")}</dt>
              <dd>{urgents}</dd>
            </div>
            <div>
              <dt>{t("aRelire")}</dt>
              <dd>{props.length}</dd>
            </div>
            <div>
              <dt>{t("signalements")}</dt>
              <dd>{signalements.length}</dd>
            </div>
          </dl>
          {premiere ? (
            <button type="button" className={styles.plein} onClick={() => ouvrir(premiere)}>
              {urgents > 0 ? t("commencer") : t("commencerFile")}
            </button>
          ) : null}
        </div>
        {groupes.map((g) => (
          <section key={g.u}>
            <h3 className={styles.rubrique}>
              {t(`groupes.${g.u}`)} <span>{g.liste.length}</span>
            </h3>
            <ul className={r.file}>
              {g.liste.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    aria-current={p.id === ouvert || undefined}
                    onClick={() => ouvrir(p)}
                  >
                    <span className={r.ligneTitre}>
                      <strong>{p.titre}</strong>
                      {p.alertes.length > 0 ? (
                        <span className={r.etiquette}>{t("alerteAuto")}</span>
                      ) : null}
                      {p.statut === "asked" ? (
                        <span className={r.etiquetteCalme}>{t("attendAuteur")}</span>
                      ) : null}
                    </span>
                    <span>
                      {p.alertes[0]
                        ? tm(`alertes.${p.alertes[0].code}`, { detail: p.alertes[0].detail })
                        : p.motif}
                    </span>
                    <small>
                      {t("ilYa", { auteur: p.auteur, date: date.format(new Date(p.cree_le)) })}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}
        {signalements.length > 0 ? (
          <section>
            <h3 className={styles.rubrique}>
              {t("groupeSignalements")} <span>{signalements.length}</span>
            </h3>
            <ul className={r.file}>
              {signalements.map((s) => (
                <li key={s.id}>
                  <button
                    type="button"
                    aria-current={s.id === ouvert || undefined}
                    onClick={() => ouvrirSignalement(s)}
                  >
                    <span className={r.ligneTitre}>
                      <strong>
                        {s.titre ?? tp("page")} · {ou(s.cible)}
                      </strong>
                      {s.bandeau ? <span className={r.etiquette}>{t("alerteAuto")}</span> : null}
                    </span>
                    <span>
                      {s.genre === "error"
                        ? ts(`typesErreur.${s.type}`)
                        : `${tp("illicite")} · ${ts(`typesIllicite.${s.type}`)}`}
                      {s.juste ? ` · ${t("juste", { texte: s.juste })}` : ""}
                    </span>
                    <small>
                      {s.code} · {tp(`statuts.${s.statut}`)}
                    </small>
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {touches ? <p className={r.touches}>{t("touches")}</p> : null}
      </div>
      <div className={r.panneau}>
        {ecran.e === "proposition"
          ? vueProposition(ecran.id)
          : ecran.e === "signalement"
            ? vueSignalement(ecran.id)
            : null}
      </div>
    </div>
  );
}
