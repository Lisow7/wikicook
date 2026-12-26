"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { getPathname, Link } from "@/i18n/navigation";
import { regionParId } from "@/lib/contenu/regions";
import { difference, motsRemplaces } from "@/lib/domain/differences";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";
import { Annonce } from "./Annonce";
import { contestationDe, Demande, usePhrase, useReperes, type Ligne } from "./Demande";
import { useNommer } from "./Difference";
import { restauration, Restaurer } from "./Restaurer";
import { SurLArdoise } from "./SurLArdoise";
import type { Boite, Directe, FicheARestaurer, Signalement } from "./types";
import { useDecisions, type Decision } from "./useDecisions";
import { useEnvoi } from "./useEnvoi";
import { useGrandEcran, useTouches } from "./useTouches";
import { Verifier } from "./Verifier";

/**
 * La boîte « À faire » (planche du même nom) : tout ce qui attend un relecteur, le plus grave en
 * haut, réglé sur place. Dès 900 px, la liste reste à gauche et la ligne choisie s'ouvre à droite.
 */

type Etat =
  | { e: "chargement" }
  | { e: "erreur"; quoi: "indisponible" | "connexion" | "role" }
  | { e: "pret"; boite: Boite; lueLe: Date };

type Vue =
  | { v: "boite" }
  /** Ordinateur seulement : la demande ouverte à droite. */
  | { v: "ligne"; id: string }
  | { v: "verifier"; version: string }
  | { v: "restaurer"; fiche: FicheARestaurer; depart?: string; retour: Vue };

type Groupe = "sante" | "illicite" | "attend" | "plats" | "auteur";

/** Combien de fiches à vérifier montrer avant « Voir les autres ». */
const PREMIERES = 3;

function groupeDe(l: Ligne): Groupe {
  if (l.genre === "plat") return "plats";
  if (l.genre === "mesure") return "attend";
  if (l.genre === "signalement")
    return l.s.genre === "illegal"
      ? "illicite"
      : l.s.bandeau || l.s.type === "allergene"
        ? "sante"
        : "attend";
  if (l.p.statut === "asked") return "auteur";
  return l.p.urgence === 1 || l.p.alertes.length > 0 ? "sante" : "attend";
}

/** Depuis quand la personne attend. */
const creeLe = (l: Ligne) =>
  contestationDe(l)?.conteste_le ??
  (l.genre === "mesure"
    ? l.m.conteste_le
    : (l.genre === "signalement" ? l.s : l.genre === "proposition" ? l.p : l.d).cree_le);

function adresses(langue: "fr" | "en", region: string | null, slug: string | null) {
  const reg = region ? regionParId(region) : undefined;
  if (!reg || !slug) return { fiche: null, editeur: null };
  const params = { region: reg[langue].slug, slug };
  return {
    fiche: getPathname({ locale: langue, href: { pathname: "/recettes/[region]/[slug]", params } }),
    editeur: getPathname({
      locale: langue,
      href: { pathname: "/modifier/[region]/[slug]", params },
    }),
  };
}

export function AFaire({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("Relecture");
  const [etat, setEtat] = useState<Etat>({ e: "chargement" });

  const lire = useCallback(async (): Promise<Etat> => {
    try {
      const lu = await fetch("/api/relecture", { credentials: "same-origin", cache: "no-store" });
      if (lu.status === 401) return { e: "erreur", quoi: "connexion" };
      if (lu.status === 403) return { e: "erreur", quoi: "role" };
      if (!lu.ok) throw new Error(String(lu.status));
      return { e: "pret", boite: (await lu.json()) as Boite, lueLe: new Date() };
    } catch {
      return { e: "erreur", quoi: "indisponible" };
    }
  }, []);

  const charger = useCallback(async () => {
    setEtat({ e: "chargement" });
    setEtat(await lire());
  }, [lire]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture au chargement
    void charger();
  }, [charger]);

  /** Relit en silence : en cas de panne, la liste déjà affichée reste là. */
  const relire = useCallback(async () => {
    const lu = await lire();
    if (lu.e !== "pret") return false;
    setEtat(lu);
    return true;
  }, [lire]);

  const changer = useCallback((modifier: (b: Boite) => Boite) => {
    setEtat((e) => (e.e === "pret" ? { ...e, boite: modifier(e.boite) } : e));
  }, []);

  if (etat.e === "chargement") {
    return (
      <div className={r.etroit} aria-busy="true">
        <p className={r.meta}>{t("chargement")}</p>
        {[1, 2, 3].map((n) => (
          <div key={n} className={r.attente} aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
        ))}
      </div>
    );
  }
  if (etat.e === "erreur") {
    return (
      <div className={r.etroit} role="alert">
        {etat.quoi === "indisponible" ? (
          <>
            <h2 className={r.titre}>{t("panneTitre")}</h2>
            <p className={styles.sous}>{t("panneTexte")}</p>
            <div className={r.boutons}>
              <button type="button" className={r.plein} onClick={() => void charger()}>
                {t("reessayer")}
              </button>
            </div>
          </>
        ) : (
          <>
            <p className={styles.alerte}>{t(etat.quoi)}</p>
            {etat.quoi === "connexion" ? (
              <Link href="/connexion" prefetch={false} className={styles.contour}>
                {t("seConnecter")}
              </Link>
            ) : null}
          </>
        )}
      </div>
    );
  }
  return (
    <Liste
      langue={langue}
      boite={etat.boite}
      lueLe={etat.lueLe}
      relire={relire}
      changer={changer}
      pied={
        <p className={r.pied}>
          <Link href="/relecture/essai" prefetch={false} className={r.lien}>
            {t("entrainer")}
          </Link>
        </p>
      }
    />
  );
}

/** La boîte affichée, pour de vrai ou dans le bac à sable (`useEnvoi`). `pied` : sous la liste. */
export function Liste({
  langue,
  boite,
  lueLe,
  relire,
  changer,
  pied,
}: {
  langue: "fr" | "en";
  boite: Boite;
  lueLe: Date;
  relire: () => Promise<boolean>;
  changer: (modifier: (b: Boite) => Boite) => void;
  pied: ReactNode;
}) {
  const t = useTranslations("Relecture");
  const { essai, envoyer } = useEnvoi();
  const phrase = usePhrase();
  const { age, reperes } = useReperes(lueLe);
  const nommer = useNommer();
  const grand = useGrandEcran();
  const decisions = useDecisions(relire);
  const { caches } = decisions;
  const [vue, setVue] = useState<Vue>({ v: "boite" });
  const [toutes, setToutes] = useState(false);
  const zone = useRef<HTMLDivElement>(null);
  const defilement = useRef(0);

  const lignes = useMemo(() => {
    const toutesLignes: Ligne[] = [
      ...boite.signalements.map((s) => ({ genre: "signalement" as const, id: s.id, s })),
      ...boite.propositions.map((p) => ({ genre: "proposition" as const, id: p.id, p })),
      ...boite.demandes
        .filter((d) => d.statut === "pending")
        .map((d) => ({ genre: "plat" as const, id: d.id, d })),
      ...boite.mesures.map((m) => ({ genre: "mesure" as const, id: m.id, m })),
    ];
    return toutesLignes
      .filter((l) => !caches.has(l.id))
      .sort((a, b) => creeLe(a).localeCompare(creeLe(b)));
  }, [boite, caches]);
  const groupes = (["illicite", "sante", "attend", "plats", "auteur"] as const)
    .map((g) => ({ g, liste: lignes.filter((l) => groupeDe(l) === g) }))
    .filter((x) => x.liste.length > 0);
  const ordre = groupes.flatMap((x) => x.liste);
  const fiches = boite.fiches.filter((f) => !caches.has(f.version));
  const directes = boite.directes.filter(
    (d) => !caches.has(d.id) && !caches.has(`restaurer:${d.version_avant}`),
  );
  const affichees = boite.demandes.filter((d) => d.statut !== "pending" && !caches.has(d.id));
  const verifiees = boite.total - fiches.length;
  // Ce qui attend l'auteur n'attend pas le relecteur : pas compté.
  const nombre = ordre.filter((l) => groupeDe(l) !== "auteur").length;

  // ——— Ce qui est ouvert ———
  const demandee = vue.v === "ligne" ? ordre.find((l) => l.id === vue.id) : undefined;
  const aVerifier =
    vue.v === "verifier" ? fiches.find((f) => f.version === vue.version) : undefined;
  const rienDOuvert = !demandee && !aVerifier && vue.v !== "restaurer";
  // Sur ordinateur, la première ligne s'ouvre d'elle-même.
  const ligne = demandee ?? (grand && rienDOuvert ? ordre[0] : undefined);
  const fiche = aVerifier ?? (grand && rienDOuvert && !ligne ? fiches[0] : undefined);
  const pleinEcran = !grand && (fiche !== undefined || vue.v === "restaurer");

  /** Place le lecteur au clavier sur une ligne, ou en tête de la boîte. */
  const viser = useCallback((id?: string) => {
    requestAnimationFrame(() => {
      const z = zone.current;
      const cible =
        (id ? z?.querySelector<HTMLElement>(`[data-ligne="${CSS.escape(id)}"]`) : null) ??
        z?.querySelector<HTMLElement>("[data-tete]");
      cible?.focus({ preventScroll: !id });
    });
  }, []);

  function ouvrir(suivante: Vue) {
    if (!grand && vue.v === "boite") defilement.current = window.scrollY;
    setVue(suivante);
    if (!grand) requestAnimationFrame(() => window.scrollTo(0, 0));
  }

  function fermer(suivante: Vue = { v: "boite" }) {
    setVue(suivante);
    if (!grand && suivante.v === "boite")
      requestAnimationFrame(() => window.scrollTo(0, defilement.current));
  }

  function decider(d: Decision) {
    // La ligne d'après prend sa place, plutôt que de revenir en haut de la liste.
    const i = ordre.findIndex((l) => l.id === d.id);
    const apres = ordre[i + 1] ?? ordre[i - 1];
    decisions.decider(d);
    if (grand && i >= 0 && apres) setVue({ v: "ligne", id: apres.id });
    else fermer();
  }

  function prendreEnCharge(s: Signalement) {
    changer((b) => ({
      ...b,
      signalements: b.signalements.map((x) =>
        x.id === s.id ? { ...x, statut: "in_progress" } : x,
      ),
    }));
    // Sans suite si l'envoi rate : « C'est corrigé » reste possible, et dit le vrai statut.
    void envoyer("/api/relecture/signalement", { id: s.id, statut: "in_progress" }, true);
  }

  function annulerDirecte(d: Directe) {
    if (!d.actuelle) {
      const retour: Vue = { v: "boite" };
      return ouvrir({ v: "restaurer", fiche: d, depart: d.version_avant, retour });
    }
    decider({
      ...restauration(d.version_avant, t("directeMotif"), t("directeAnnulee")),
      id: d.id,
    });
  }

  function changerDeLigne(pas: 1 | -1) {
    const suite: { id: string; vue: Vue }[] = [
      ...ordre.map((l) => ({ id: l.id, vue: { v: "ligne" as const, id: l.id } })),
      ...fiches.map((f) => ({
        id: f.version,
        vue: { v: "verifier" as const, version: f.version },
      })),
    ];
    const ici = suite.findIndex((x) => x.id === (ligne?.id ?? fiche?.version));
    const cible = suite[ici < 0 ? 0 : ici + pas];
    if (!cible) return;
    if (ici + pas >= ordre.length + PREMIERES) setToutes(true);
    setVue(cible.vue);
    viser();
  }
  function cliquer(action: "oui" | "non") {
    zone.current?.querySelector<HTMLElement>(`[data-action="${action}"]`)?.click();
  }
  const touches = useTouches(zone, {
    j: grand && (() => changerDeLigne(1)),
    k: grand && (() => changerDeLigne(-1)),
    a: grand && ligne !== undefined && (() => cliquer("oui")),
    r: grand && ligne !== undefined && (() => cliquer("non")),
  });

  const demande = (l: Ligne) => {
    const { region, slug } =
      l.genre === "signalement"
        ? l.s
        : l.genre === "proposition"
          ? l.p
          : { region: null, slug: null };
    return (
      <Demande
        key={l.id}
        langue={langue}
        ligne={l}
        admin={boite.admin}
        maintenant={lueLe}
        liens={adresses(langue, region, slug)}
        touches={touches && grand}
        decider={decider}
        prendreEnCharge={prendreEnCharge}
      />
    );
  };

  const resumeDirecte = (d: Directe) => {
    const [c] = d.changements;
    const mots =
      c && d.changements.length === 1 ? motsRemplaces(difference(c, langue, nommer)) : null;
    return mots ? t("devient", mots) : t("quoi.plusieurs", { n: d.changements.length });
  };

  // ——— La liste ———
  const titreGroupe = (g: Groupe, n: number) => (
    <h2 className={r.rubrique} data-urgent={g === "sante" || g === "illicite" || undefined}>
      {t(`groupes.${g}`)} <span>{n}</span>
    </h2>
  );
  const montrees = toutes ? fiches : fiches.slice(0, PREMIERES);
  const toutFait = nombre === 0 && fiches.length === 0;
  const liste = (
    <>
      {nombre === 0 ? (
        <div className={r.vide}>
          <p className={r.titre}>{toutFait ? t("toutFait") : t("personne")}</p>
          <p className={styles.sous}>
            {essai
              ? t("toutFaitEssai")
              : toutFait
                ? t("toutFaitTexte", { n: boite.total })
                : t("discord")}
          </p>
        </div>
      ) : null}
      {groupes.map(({ g, liste: l }) => (
        <section key={g}>
          {titreGroupe(g, l.length)}
          {grand ? (
            <ul className={r.lignes}>
              {l.map((x) => (
                <li key={x.id}>
                  <button
                    type="button"
                    aria-current={x.id === ligne?.id || undefined}
                    onClick={() => ouvrir({ v: "ligne", id: x.id })}
                  >
                    {phrase(x)}
                    <small className={r.meta}>{reperes(x)}</small>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            l.map((x) => (
              <article key={x.id} className={r.demande}>
                <h3 data-ligne={x.id} tabIndex={-1}>
                  {phrase(x)}
                </h3>
                {demande(x)}
              </article>
            ))
          )}
        </section>
      ))}
      {fiches.length > 0 ? (
        <section>
          <h2 className={r.rubrique}>
            {t("groupes.fiches")}{" "}
            <span>{t("avancement", { n: verifiees, total: boite.total })}</span>
          </h2>
          <div className={r.avancement} aria-hidden="true">
            <i style={{ inlineSize: `${(verifiees / Math.max(boite.total, 1)) * 100}%` }} />
          </div>
          <ul className={r.lignes}>
            {montrees.map((f) =>
              grand ? (
                <li key={f.version}>
                  <button
                    type="button"
                    aria-current={f.version === fiche?.version || undefined}
                    onClick={() => ouvrir({ v: "verifier", version: f.version })}
                  >
                    {f.titre}
                    <small className={r.meta}>{t("version", { numero: f.numero })}</small>
                  </button>
                </li>
              ) : (
                <li key={f.version} className={r.rangee}>
                  <span data-ligne={f.version} tabIndex={-1}>
                    <strong>{f.titre}</strong>
                    <small className={r.meta}>{t("version", { numero: f.numero })}</small>
                  </span>
                  <button
                    type="button"
                    className={r.contour}
                    aria-label={t("verifierFiche", { titre: f.titre })}
                    onClick={() => ouvrir({ v: "verifier", version: f.version })}
                  >
                    {t("verifierBouton")}
                  </button>
                </li>
              ),
            )}
          </ul>
          {!toutes && fiches.length > PREMIERES ? (
            <button type="button" className={r.lien} onClick={() => setToutes(true)}>
              {t("voirAutres", { n: fiches.length - PREMIERES })}
            </button>
          ) : null}
        </section>
      ) : null}
      {directes.length > 0 ? (
        <section>
          <h2 className={r.rubrique}>
            {t("groupes.directes")} <span>{t("septJours")}</span>
          </h2>
          <ul className={r.lignes}>
            {directes.map((d) => (
              <li key={d.id} className={r.rangee}>
                <span data-ligne={d.id} tabIndex={-1}>
                  <strong>
                    {d.a_moi
                      ? t("directeAMoi", { titre: d.titre })
                      : t("directe", { auteur: d.auteur, titre: d.titre })}
                  </strong>
                  <small className={r.meta}>
                    {age(d.publiee_le)} · {resumeDirecte(d)}
                  </small>
                </span>
                <button
                  type="button"
                  className={r.contour}
                  aria-label={t("directeRestaurer", { titre: d.titre })}
                  onClick={() => annulerDirecte(d)}
                >
                  {t("restaurer")}
                </button>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
      {affichees.length > 0 ? (
        <SurLArdoise
          demandes={affichees}
          changer={(id, statut) =>
            changer((b) => ({
              ...b,
              demandes: b.demandes.map((d) => (d.id === id ? { ...d, statut } : d)),
            }))
          }
          decider={decider}
        />
      ) : null}
      {pied}
      {touches && grand ? <p className={r.touches}>{t("touches")}</p> : null}
    </>
  );

  const ouvert =
    vue.v === "restaurer" ? (
      <Restaurer
        key={`${vue.fiche.region}/${vue.fiche.slug}`}
        langue={langue}
        fiche={vue.fiche}
        depart={vue.depart}
        decider={decider}
      />
    ) : fiche ? (
      <Verifier
        key={fiche.version}
        fiche={fiche}
        liens={adresses(langue, fiche.region, fiche.slug)}
        decider={decider}
        restaurer={() =>
          ouvrir({ v: "restaurer", fiche, retour: { v: "verifier", version: fiche.version } })
        }
      />
    ) : ligne && grand ? (
      <>
        {ligne.genre === "plat" || ligne.genre === "mesure" ? null : (
          <p className={r.meta}>{(ligne.genre === "signalement" ? ligne.s : ligne.p).titre}</p>
        )}
        <h2 className={r.titre} data-ligne={ligne.id} data-tete tabIndex={-1}>
          {phrase(ligne)}
        </h2>
        {demande(ligne)}
      </>
    ) : null;

  const retour =
    vue.v === "restaurer" || pleinEcran ? (
      <button
        type="button"
        className={r.lien}
        onClick={() => {
          fermer(vue.v === "restaurer" ? vue.retour : { v: "boite" });
          viser();
        }}
      >
        {t(vue.v === "restaurer" && vue.retour.v === "verifier" ? "retourVerifier" : "retourBoite")}
      </button>
    ) : null;

  return (
    <div ref={zone}>
      <Compteur nombre={nombre} />
      {boite.admin ? <LienGestion langue={langue} /> : null}
      {grand ? (
        <div className={r.cadre}>
          <div className={r.cote}>{liste}</div>
          <div className={r.panneau}>
            {retour}
            {ouvert}
          </div>
        </div>
      ) : pleinEcran ? (
        <div className={r.etroit}>
          {retour}
          {ouvert}
        </div>
      ) : (
        <div className={r.etroit}>
          <p className={styles.cache} data-tete tabIndex={-1}>
            {t("nombre", { n: nombre })}
          </p>
          {liste}
        </div>
      )}
      <Annonce decisions={decisions} rendre={viser} />
    </div>
  );
}

/** « Gestion », à droite du titre : pour l'administrateur seul. */
function LienGestion({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("Relecture");
  const place = document.getElementById("a-faire-gestion");
  if (!place) return null;
  return createPortal(
    <a className={r.lien} href={getPathname({ locale: langue, href: "/relecture/gestion" })}>
      {t("gestion")}
    </a>,
    place,
  );
}

/** « À faire · 5 » : le nombre de personnes qui attendent, à côté du titre de la page. */
function Compteur({ nombre }: { nombre: number }) {
  const place = document.getElementById("a-faire-nombre");
  return place && nombre > 0 ? createPortal(` · ${nombre}`, place) : null;
}
