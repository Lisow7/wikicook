"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Puce } from "@/components";
import { Link } from "@/i18n/navigation";
import { lireCompte } from "@/lib/compte/client";
import { useTurnstile } from "@/lib/contribuer/useTurnstile";
import styles from "./signaler.module.css";

/**
 * Signaler (SPEC F10, planche J5 A2-A4, B1, B4). Sans compte : la session anonyme et le code
 * de suivi sont créés par le serveur au premier envoi. Le brouillon reste sur l'appareil tant
 * qu'il n'est pas parti. Anti-robot : Cloudflare Turnstile, invisible le plus souvent.
 */

export interface CibleAffichee {
  valeur: string;
  libelle: string;
  cite?: string;
}

interface Props {
  langue: "fr" | "en";
  cleSite: string;
  fiche: { id: string; titre: string; adresse: string } | null;
  /** Un mot du lexique : quatre choix et une phrase suffisent. */
  mot?: { slug: string; nom: string; adresse: string };
  /** Sans fiche : les recettes proposées, avec l'adresse de leur formulaire. */
  recettes?: readonly { id: string; titre: string; adresse: string }[];
  cibles: readonly CibleAffichee[];
  typesErreur: readonly string[];
  typesIllicite: readonly string[];
  comments: readonly string[];
}

type Ecran = "choix" | "error" | "illegal" | "envoye" | "echec";
type Echec = "trop" | "robot" | "suspendu" | "indisponible" | "horsLigne" | "format";

interface Brouillon {
  fiche: string | null;
  cible: string;
  type: string;
  ecrit: string;
  juste: string;
  comment: string[];
  typeIllicite: string;
  emplacement: string;
  explication: string;
  nom: string;
  email: string;
}

interface Envoye {
  genre: "error" | "illegal";
  numero: number;
  code: string;
  le: string;
}

const CLE_BROUILLON = "wk-signaler-brouillon";

function vide(fiche: string | null): Brouillon {
  return {
    fiche,
    cible: "",
    type: "",
    ecrit: "",
    juste: "",
    comment: [],
    typeIllicite: "",
    emplacement: "",
    explication: "",
    nom: "",
    email: "",
  };
}

function Chevron() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M9 5l7 7-7 7" />
    </svg>
  );
}

function Erreur({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className={styles.messageErreur}>
      {children}
    </p>
  );
}

export function Signaler({
  langue,
  cleSite,
  fiche,
  mot,
  recettes = [],
  cibles,
  typesErreur,
  typesIllicite,
  comments,
}: Props) {
  const t = useTranslations("Signaler");
  const page = mot ? `mot:${mot.slug}` : (fiche?.id ?? null);
  const [ecran, setEcran] = useState<Ecran>(mot ? "error" : "choix");
  const [b, setB] = useState<Brouillon>(() => vide(page));
  const [erreurs, setErreurs] = useState<Record<string, string>>({});
  const [envoi, setEnvoi] = useState(false);
  const [echec, setEchec] = useState<Echec>("indisponible");
  const [envoye, setEnvoye] = useState<Envoye | null>(null);
  const [compte, setCompte] = useState(false);
  const [bonneFoi, setBonneFoi] = useState(false);
  const [nomRecette, setNomRecette] = useState("");
  const [dernier, setDernier] = useState<"error" | "illegal">("error");
  const formulaire = ecran === "error" || ecran === "illegal";
  const turnstile = useTurnstile(formulaire, cleSite, langue);
  const titreEcran = useRef<HTMLHeadingElement>(null);
  const pret = useRef(false);

  // Au chargement : brouillon gardé, puis paramètres de l'adresse (?genre=error&cible=etape:2:1).
  useEffect(() => {
    let lu = vide(page);
    try {
      const garde = JSON.parse(localStorage.getItem(CLE_BROUILLON) ?? "null") as Brouillon | null;
      if (garde && garde.fiche === page) lu = { ...lu, ...garde };
    } catch {
      // Brouillon illisible : on repart de zéro.
    }
    const params = new URLSearchParams(window.location.search);
    const cible = params.get("cible");
    if (cible && cibles.some((c) => c.valeur === cible)) {
      lu.cible = cible;
      lu.ecrit = cibles.find((c) => c.valeur === cible)?.cite ?? lu.ecrit;
    }
    const type = params.get("type");
    if (type && typesErreur.includes(type)) lu.type = type;
    const genre = params.get("genre");
    /* eslint-disable react-hooks/set-state-in-effect -- état relu une fois de l'appareil et de l'adresse */
    setB(lu);
    if (genre === "error" || genre === "illegal") setEcran(genre);
    /* eslint-enable react-hooks/set-state-in-effect */
    pret.current = true;
    void lireCompte().then((c) => setCompte(Boolean(c?.connecte)));
  }, [page, cibles, typesErreur]);

  // Le brouillon est gardé à chaque frappe, effacé une fois envoyé.
  useEffect(() => {
    if (!pret.current) return;
    try {
      localStorage.setItem(CLE_BROUILLON, JSON.stringify(b));
    } catch {
      // Stockage plein ou interdit : le formulaire marche quand même.
    }
  }, [b]);

  // Chaque changement d'écran place le focus sur son titre (lecteurs d'écran).
  useEffect(() => {
    if (pret.current) titreEcran.current?.focus();
  }, [ecran]);

  const maj = <K extends keyof Brouillon>(cle: K, valeur: Brouillon[K]) => {
    setB((avant) => ({ ...avant, [cle]: valeur }));
    setErreurs((avant) => {
      if (!avant[cle]) return avant;
      const reste = { ...avant };
      delete reste[cle];
      return reste;
    });
  };

  function choisirCible(valeur: string) {
    const cite = cibles.find((c) => c.valeur === valeur)?.cite;
    const ancienne = cibles.find((c) => c.valeur === b.cible)?.cite;
    // La citation suit la partie choisie, sauf si la personne a déjà écrit autre chose.
    if (cite !== undefined && (b.ecrit === "" || b.ecrit === ancienne)) maj("ecrit", cite);
    maj("cible", valeur);
  }

  /** Recette reconnue : on continue sur son formulaire, qui connaît ses étapes. Rien n'est perdu. */
  function choisirRecette(nom: string) {
    setNomRecette(nom);
    if (erreurs.recette) setErreurs({});
    // « crepes » vaut « Crêpes ».
    const trouvee = recettes.find(
      (r) => r.titre.localeCompare(nom.trim(), langue, { sensitivity: "base" }) === 0,
    );
    if (!trouvee) return;
    try {
      localStorage.setItem(CLE_BROUILLON, JSON.stringify({ ...b, fiche: trouvee.id }));
    } catch {
      // Stockage refusé : le formulaire de la fiche s'ouvre vide.
    }
    window.location.assign(trouvee.adresse);
  }

  function verifier(genre: "error" | "illegal"): Record<string, string> {
    const e: Record<string, string> = {};
    if (!b.cible && fiche) e.cible = t("champRequis");
    if (genre === "error") {
      if (!fiche && !mot) e.recette = t("recetteRequise");
      if (!b.type) e.type = t("champRequis");
      if (mot && b.type === "source" && b.juste.trim().length < 3) e.juste = t("sourceRequise");
    } else {
      if (!b.typeIllicite) e.typeIllicite = t("champRequis");
      if (b.explication.trim().length < 10) e.explication = t("explicationCourte");
      if (b.nom.trim().length < 2) e.nom = t("nomRequis");
      if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(b.email.trim())) e.email = t("emailRequis");
      if (!bonneFoi) e.bonneFoi = t("bonneFoiRequise");
    }
    return e;
  }

  async function envoyer(e: FormEvent, genre: "error" | "illegal") {
    e.preventDefault();
    if (envoi) return;
    setDernier(genre);
    const miel = new FormData(e.currentTarget as HTMLFormElement).get("site");
    const site = typeof miel === "string" ? miel : "";
    const trouvees = verifier(genre);
    setErreurs(trouvees);
    if (Object.keys(trouvees).length > 0) {
      const premier = Object.keys(trouvees)[0];
      document.querySelector<HTMLElement>(`[data-champ="${premier}"]`)?.focus();
      return;
    }
    if (!navigator.onLine) {
      setEchec("horsLigne");
      setEcran("echec");
      return;
    }
    setEnvoi(true);
    const jeton = await turnstile.obtenir();
    const cible = mot ? `mot:${mot.slug}` : b.cible || "page";
    const corps =
      genre === "error"
        ? {
            genre,
            fiche: fiche?.id ?? null,
            cible,
            langue,
            jeton,
            site,
            type: b.type,
            ecrit: b.ecrit,
            juste: b.juste,
            comment: b.comment,
          }
        : {
            genre,
            fiche: fiche?.id ?? null,
            cible,
            langue,
            jeton,
            site,
            type: b.typeIllicite,
            explication: [b.emplacement.trim(), b.explication.trim()].filter(Boolean).join("\n"),
            nom: b.nom,
            email: b.email,
            bonneFoi: true,
          };
    let statut = 0;
    let lu: { erreur?: string; numero?: number; code?: string; le?: string } = {};
    try {
      const r = await fetch("/api/signaler", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(corps),
        credentials: "same-origin",
      });
      statut = r.status;
      lu = (await r.json().catch(() => ({}))) as typeof lu;
    } catch {
      statut = 0;
    }
    setEnvoi(false);
    turnstile.renouveler();
    if (statut === 200 && lu.numero && lu.code) {
      setEnvoye({ genre, numero: lu.numero, code: lu.code, le: lu.le ?? new Date().toISOString() });
      try {
        localStorage.removeItem(CLE_BROUILLON);
      } catch {
        // Rien à faire.
      }
      setB(vide(page));
      setBonneFoi(false);
      setEcran("envoye");
      return;
    }
    setEchec(
      statut === 0
        ? navigator.onLine
          ? "indisponible"
          : "horsLigne"
        : lu.erreur === "trop" ||
            lu.erreur === "robot" ||
            lu.erreur === "suspendu" ||
            lu.erreur === "format"
          ? lu.erreur
          : "indisponible",
    );
    setEcran("echec");
  }

  const retourFiche = mot ? (
    <a href={mot.adresse} className={styles.contour}>
      {t("retourMot")}
    </a>
  ) : fiche ? (
    <a href={fiche.adresse} className={styles.contour}>
      {t("retourFiche")}
    </a>
  ) : (
    <Link href="/" prefetch={false} className={styles.contour}>
      {t("retourAccueil")}
    </Link>
  );

  const champCible = fiche ? (
    <div className={styles.champ}>
      <label htmlFor="champ-cible" className={styles.etiquette}>
        {t("ou")}
      </label>
      <select
        id="champ-cible"
        data-champ="cible"
        value={b.cible}
        onChange={(e) => choisirCible(e.target.value)}
        aria-invalid={Boolean(erreurs.cible)}
        aria-describedby={erreurs.cible ? "err-cible" : undefined}
      >
        <option value="" disabled>
          {t("ouAide")}
        </option>
        {cibles.map((c) => (
          <option key={c.valeur} value={c.valeur}>
            {c.libelle}
          </option>
        ))}
      </select>
      {erreurs.cible ? <Erreur id="err-cible">{erreurs.cible}</Erreur> : null}
    </div>
  ) : null;

  const piedEnvoi = (texte: string) => (
    <div className={styles.pied}>
      <p className={styles.aide}>
        {compte ? t("avecCompte") : mot ? t("sansCompteMot") : t("sansCompte")}
      </p>
      <div ref={turnstile.zone} className={styles.turnstile} aria-label={t("antiRobot")} />
      <button type="submit" className={styles.plein} disabled={envoi} aria-busy={envoi}>
        {envoi ? t("envoi") : texte}
      </button>
    </div>
  );

  if (ecran === "choix") {
    return (
      <div className={styles.ecran}>
        <h2 ref={titreEcran} tabIndex={-1} className={styles.question}>
          {t("question")}
        </h2>
        {fiche ? (
          <p className={styles.sousTitre}>
            {t.rich("surFiche", { titre: fiche.titre, b: (c) => <strong>{c}</strong> })}
          </p>
        ) : null}
        <ul className={styles.choix}>
          <li>
            <button type="button" className={styles.option} onClick={() => setEcran("error")}>
              <span className={styles.optionTitre}>
                {t("erreurTitre")}
                <Chevron />
              </span>
              <span className={styles.optionTexte}>{t("erreurTexte")}</span>
              <span className={styles.repere}>{t("erreurRepere")}</span>
            </button>
          </li>
          <li>
            <button type="button" className={styles.option} onClick={() => setEcran("illegal")}>
              <span className={styles.optionTitre}>
                {t("illiciteTitre")}
                <Chevron />
              </span>
              <span className={styles.optionTexte}>{t("illiciteTexte")}</span>
              <span className={styles.repere}>{t("illiciteRepere")}</span>
            </button>
          </li>
          <li>
            <Link href="/participation" prefetch={false} className={styles.lienLigne}>
              <span>
                {t("participation")}
                <small>{t("participationAide")}</small>
              </span>
              <Chevron />
            </Link>
          </li>
        </ul>
        <p className={styles.info}>{t("gout")}</p>
      </div>
    );
  }

  // Pot de miel : invisible pour les personnes, rempli par les robots naïfs.
  const miel = (
    <input
      type="text"
      name="site"
      tabIndex={-1}
      autoComplete="off"
      aria-hidden="true"
      className={styles.miel}
      defaultValue=""
    />
  );

  if (ecran === "error" && mot) {
    return (
      <form className={styles.ecran} onSubmit={(e) => void envoyer(e, "error")} noValidate>
        <p className={styles.repere}>{t("dansLexique", { nom: mot.nom })}</p>
        <h2 ref={titreEcran} tabIndex={-1} id="titre-mot" className={styles.titreForm}>
          {t("motTitre")}
        </h2>
        <div
          className={styles.cases}
          role="radiogroup"
          aria-labelledby="titre-mot"
          aria-describedby={erreurs.type ? "err-type" : undefined}
        >
          {typesErreur.map((type, i) => (
            <label key={type}>
              <input
                type="radio"
                name="type"
                data-champ={i === 0 ? "type" : undefined}
                checked={b.type === type}
                onChange={() => maj("type", type)}
              />
              <span>{t(`typesMot.${type}`)}</span>
            </label>
          ))}
        </div>
        {erreurs.type ? <Erreur id="err-type">{erreurs.type}</Erreur> : null}
        <div className={styles.champ}>
          <label htmlFor="champ-juste" className={styles.etiquette}>
            {b.type === "source" ? t("jusSource") : t("juste")}
          </label>
          <textarea
            id="champ-juste"
            data-champ="juste"
            value={b.juste}
            onChange={(e) => maj("juste", e.target.value)}
            maxLength={1000}
            rows={3}
            aria-invalid={Boolean(erreurs.juste)}
            aria-describedby={erreurs.juste ? "err-juste" : undefined}
          />
          {erreurs.juste ? <Erreur id="err-juste">{erreurs.juste}</Erreur> : null}
        </div>
        {miel}
        {piedEnvoi(t("envoyer"))}
      </form>
    );
  }

  if (ecran === "error") {
    return (
      <form className={styles.ecran} onSubmit={(e) => void envoyer(e, "error")} noValidate>
        <h2 ref={titreEcran} tabIndex={-1} className={styles.titreForm}>
          {t("erreurTitre")}
        </h2>
        {fiche ? null : (
          <div className={styles.champ}>
            <label htmlFor="champ-recette" className={styles.etiquette}>
              {t("quelleRecette")}
            </label>
            <input
              id="champ-recette"
              data-champ="recette"
              list="recettes"
              value={nomRecette}
              onChange={(e) => choisirRecette(e.target.value)}
              placeholder={t("quelleRecetteExemple")}
              autoComplete="off"
              maxLength={120}
              aria-invalid={Boolean(erreurs.recette)}
              aria-describedby={erreurs.recette ? "err-recette" : "aide-recette"}
            />
            <datalist id="recettes">
              {recettes.map((r) => (
                <option key={r.id} value={r.titre} />
              ))}
            </datalist>
            {erreurs.recette ? (
              <Erreur id="err-recette">{erreurs.recette}</Erreur>
            ) : (
              <small id="aide-recette">{t("quelleRecetteAide")}</small>
            )}
          </div>
        )}
        {champCible}
        <fieldset
          className={styles.groupe}
          aria-describedby={erreurs.type ? "err-type" : undefined}
        >
          <legend className={styles.etiquette}>{t("genreErreur")}</legend>
          <div className={styles.puces}>
            {typesErreur.map((type, i) => (
              <Puce
                key={type}
                data-champ={i === 0 ? "type" : undefined}
                active={b.type === type}
                onClick={() => maj("type", type)}
              >
                {t(`typesErreur.${type}`)}
              </Puce>
            ))}
          </div>
          {erreurs.type ? <Erreur id="err-type">{erreurs.type}</Erreur> : null}
        </fieldset>
        <div className={styles.champ}>
          <label htmlFor="champ-ecrit" className={styles.etiquette}>
            {t("ecrit")}
          </label>
          <textarea
            id="champ-ecrit"
            value={b.ecrit}
            onChange={(e) => maj("ecrit", e.target.value)}
            maxLength={1000}
            rows={3}
            aria-describedby="aide-ecrit"
          />
          <small id="aide-ecrit">{t("ecritAide")}</small>
        </div>
        <div className={styles.champ}>
          <label htmlFor="champ-juste" className={styles.etiquette}>
            {t("juste")}
          </label>
          <textarea
            id="champ-juste"
            value={b.juste}
            onChange={(e) => maj("juste", e.target.value)}
            maxLength={1000}
            rows={3}
            aria-describedby="aide-juste"
          />
          <small id="aide-juste">{t("justeAide")}</small>
        </div>
        <fieldset className={styles.groupe}>
          <legend className={styles.etiquette}>
            {t("comment")} <span className={styles.facultatif}>{t("facultatif")}</span>
          </legend>
          <div className={styles.puces}>
            {comments.map((c) => (
              <Puce
                key={c}
                active={b.comment.includes(c)}
                onClick={() =>
                  maj(
                    "comment",
                    b.comment.includes(c) ? b.comment.filter((x) => x !== c) : [...b.comment, c],
                  )
                }
              >
                {t(`comments.${c}`)}
              </Puce>
            ))}
          </div>
        </fieldset>
        {miel}
        {piedEnvoi(t("envoyer"))}
      </form>
    );
  }

  if (ecran === "illegal") {
    return (
      <form className={styles.ecran} onSubmit={(e) => void envoyer(e, "illegal")} noValidate>
        <h2 ref={titreEcran} tabIndex={-1} className={styles.titreForm}>
          {t("illiciteTitre")}
        </h2>
        <p className={styles.info}>
          {t("illicitePlutot")}{" "}
          <button type="button" className={styles.lienTexte} onClick={() => setEcran("error")}>
            {t("illicitePlutotLien")}
          </button>
        </p>
        <fieldset
          className={styles.groupe}
          aria-describedby={erreurs.typeIllicite ? "err-typeIllicite" : undefined}
        >
          <legend className={styles.etiquette}>{t("probleme")}</legend>
          <div className={styles.puces}>
            {typesIllicite.map((type, i) => (
              <Puce
                key={type}
                data-champ={i === 0 ? "typeIllicite" : undefined}
                active={b.typeIllicite === type}
                onClick={() => maj("typeIllicite", type)}
              >
                {t(`typesIllicite.${type}`)}
              </Puce>
            ))}
          </div>
          {erreurs.typeIllicite ? (
            <Erreur id="err-typeIllicite">{erreurs.typeIllicite}</Erreur>
          ) : null}
        </fieldset>
        {champCible}
        <div className={styles.champ}>
          <label htmlFor="champ-emplacement" className={styles.etiquette}>
            {t("emplacement")}
          </label>
          <input
            id="champ-emplacement"
            value={b.emplacement}
            onChange={(e) => maj("emplacement", e.target.value)}
            maxLength={200}
          />
        </div>
        <div className={styles.champ}>
          <label htmlFor="champ-explication" className={styles.etiquette}>
            {t("pourquoi")}
          </label>
          <textarea
            id="champ-explication"
            data-champ="explication"
            value={b.explication}
            onChange={(e) => maj("explication", e.target.value)}
            maxLength={1700}
            rows={4}
            aria-invalid={Boolean(erreurs.explication)}
            aria-describedby={erreurs.explication ? "err-explication" : "aide-explication"}
          />
          {erreurs.explication ? (
            <Erreur id="err-explication">{erreurs.explication}</Erreur>
          ) : (
            <small id="aide-explication">{t("pourquoiAide")}</small>
          )}
        </div>
        <div className={styles.deux}>
          <div className={styles.champ}>
            <label htmlFor="champ-nom" className={styles.etiquette}>
              {t("nom")}
            </label>
            <input
              id="champ-nom"
              data-champ="nom"
              value={b.nom}
              onChange={(e) => maj("nom", e.target.value)}
              maxLength={120}
              autoComplete="name"
              aria-invalid={Boolean(erreurs.nom)}
              aria-describedby={erreurs.nom ? "err-nom" : undefined}
            />
            {erreurs.nom ? <Erreur id="err-nom">{erreurs.nom}</Erreur> : null}
          </div>
          <div className={styles.champ}>
            <label htmlFor="champ-email" className={styles.etiquette}>
              {t("email")}
            </label>
            <input
              id="champ-email"
              data-champ="email"
              type="email"
              value={b.email}
              onChange={(e) => maj("email", e.target.value)}
              maxLength={254}
              autoComplete="email"
              aria-invalid={Boolean(erreurs.email)}
              aria-describedby={erreurs.email ? "err-email" : undefined}
            />
            {erreurs.email ? <Erreur id="err-email">{erreurs.email}</Erreur> : null}
          </div>
        </div>
        <label className={styles.case}>
          <input
            data-champ="bonneFoi"
            type="checkbox"
            checked={bonneFoi}
            onChange={(e) => {
              setBonneFoi(e.target.checked);
              if (e.target.checked)
                setErreurs((avant) => {
                  const reste = { ...avant };
                  delete reste.bonneFoi;
                  return reste;
                });
            }}
            aria-invalid={Boolean(erreurs.bonneFoi)}
            aria-describedby={erreurs.bonneFoi ? "err-bonneFoi" : undefined}
          />
          <span>{t("bonneFoi")}</span>
        </label>
        {erreurs.bonneFoi ? <Erreur id="err-bonneFoi">{erreurs.bonneFoi}</Erreur> : null}
        <p className={styles.aide}>{t("illiciteDonnees")}</p>
        {miel}
        {piedEnvoi(t("envoyerIllicite"))}
      </form>
    );
  }

  if (ecran === "envoye" && envoye) {
    const date = new Intl.DateTimeFormat(langue, {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(envoye.le));
    return (
      <div className={styles.ecran} role="status">
        <span className={styles.coche} aria-hidden="true">
          <svg
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
        </span>
        <h2 ref={titreEcran} tabIndex={-1} className={styles.question}>
          {t("merci")}
        </h2>
        <p className={styles.sousTitre}>
          {envoye.genre === "illegal"
            ? t("merciIllicite", { numero: envoye.numero })
            : t(mot ? "merciMot" : "merciTexte")}
        </p>
        <h3 className={styles.rubrique}>{t("code")}</h3>
        <p className={styles.code}>{envoye.code}</p>
        <p className={styles.aide}>
          {t("numero", { numero: envoye.numero })} · {t("codeAide")}
        </p>
        <h3 className={styles.rubrique}>{t("suivi")}</h3>
        <ol className={styles.suivi}>
          <li data-fait="">
            <span>{t("recu")}</span>
            <time dateTime={envoye.le}>{date}</time>
          </li>
          <li>
            <span>{t("enCours")}</span>
          </li>
          <li>
            <span>{t("fini")}</span>
          </li>
        </ol>
        <div className={styles.actions}>
          {retourFiche}
          <Link href="/participation" prefetch={false} className={styles.lienTexte}>
            {t("voirParticipation")}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.ecran}>
      <h2 ref={titreEcran} tabIndex={-1} className={styles.question}>
        {t("pasEnvoye")}
      </h2>
      <p className={styles.alerte} role="alert">
        {t(echec)}
      </p>
      <p className={styles.info}>{t("garde")}</p>
      <button type="button" className={styles.contour} onClick={() => setEcran(dernier)}>
        {t("reessayer")}
      </button>
    </div>
  );
}
