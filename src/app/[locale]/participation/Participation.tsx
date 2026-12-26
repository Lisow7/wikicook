"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Onglets } from "@/components";
import { getPathname, Link } from "@/i18n/navigation";
import { regionParId } from "@/lib/contenu/regions";
import type { MaDemande } from "@/lib/domain/demandes";
import type { MaMesure } from "@/lib/domain/gestion";
import { Contester, type Recours } from "./Contester";
import { Mesures } from "./Mesures";
import styles from "./participation.module.css";

interface Ligne {
  numero: number;
  genre: "error" | "illegal";
  region: string | null;
  slug: string | null;
  titre: string | null;
  /** Un mot du lexique, dans chaque langue. */
  mot?: { fr: string; en: string };
  cible: string;
  type: string;
  statut: "received" | "in_progress" | "fixed" | "refused";
  reponse: string | null;
  cree_le: string;
  recours?: Recours;
}

interface Contribution {
  id: string;
  region: string;
  slug: string;
  titre: string;
  statut: "pending" | "asked" | "published" | "refused" | "withdrawn";
  motif: string;
  reponse: string | null;
  cree_le: string;
  recours?: Recours;
}

/** Statut d'une contribution, rapproché des couleurs des signalements. */
const COULEUR: Record<Contribution["statut"], string> = {
  pending: "in_progress",
  asked: "in_progress",
  published: "fixed",
  refused: "refused",
  withdrawn: "received",
};

/** De même pour une recette demandée. */
const COULEUR_DEMANDE: Record<MaDemande["statut"], string> = {
  pending: "received",
  listed: "in_progress",
  writing: "in_progress",
  published: "fixed",
  refused: "refused",
};

type Etat =
  | { etat: "chargement" }
  | { etat: "erreur" }
  | { etat: "pret"; code: string | null; compte: boolean; lignes: Ligne[] };

export function Participation({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("Participation");
  const ts = useTranslations("Signaler");
  const [etat, setEtat] = useState<Etat>({ etat: "chargement" });
  const [relecteur, setRelecteur] = useState(false);
  const [contributions, setContributions] = useState<Contribution[]>([]);
  const [mesures, setMesures] = useState<{ liste: MaMesure[]; lueLe: number }>({
    liste: [],
    lueLe: 0,
  });
  const [demandes, setDemandes] = useState<MaDemande[]>([]);

  const charger = useCallback(async () => {
    setEtat({ etat: "chargement" });
    try {
      const r = await fetch("/api/participation", {
        credentials: "same-origin",
        cache: "no-store",
      });
      if (!r.ok) throw new Error(String(r.status));
      const lu = (await r.json()) as {
        code: string | null;
        compte?: boolean;
        relecteur?: boolean;
        propositions?: Contribution[];
        demandes?: MaDemande[];
        mesures?: MaMesure[];
        signalements: Ligne[];
      };
      setEtat({ etat: "pret", code: lu.code, compte: Boolean(lu.compte), lignes: lu.signalements });
      setRelecteur(Boolean(lu.relecteur));
      setContributions(lu.propositions ?? []);
      setDemandes(lu.demandes ?? []);
      setMesures({ liste: lu.mesures ?? [], lueLe: Date.now() });
    } catch {
      setEtat({ etat: "erreur" });
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture au chargement
    void charger();
  }, [charger]);

  const date = (iso: string) =>
    new Intl.DateTimeFormat(langue, { day: "numeric", month: "short" }).format(new Date(iso));

  const ou = (cible: string): string => {
    const [genre, a = "", b = ""] = cible.split(":");
    if (genre === "etape") return t("cibles.etape", { temps: a, etape: b });
    if (genre === "ingredient") return t("cibles.ingredient", { nom: a.replace(/-/g, " ") });
    if (genre === "mot") return t("cibles.mot");
    const connus = ["entete", "temps", "sources", "photo", "page", "autre"];
    return connus.includes(genre ?? "") ? t(`cibles.${genre}`) : cible;
  };

  let signalements;
  if (etat.etat === "chargement") {
    signalements = (
      <p className={styles.chargement} aria-busy="true">
        {t("chargement")}
      </p>
    );
  } else if (etat.etat === "erreur") {
    signalements = (
      <div>
        <p className={styles.alerte} role="alert">
          {t("indisponible")}
        </p>
        <button type="button" className={styles.contour} onClick={() => void charger()}>
          {t("reessayer")}
        </button>
      </div>
    );
  } else {
    signalements = (
      <>
        <p className={styles.resume}>
          {etat.code && !etat.compte
            ? t("resume", { code: etat.code, nombre: etat.lignes.length })
            : t("resumeCompte", { nombre: etat.lignes.length })}
        </p>
        {etat.lignes.length === 0 ? (
          <p className={styles.vide}>{t("vide")}</p>
        ) : (
          <ul className={styles.liste}>
            {etat.lignes.map((l) => (
              <li key={l.numero}>
                <p className={styles.meta}>
                  <span>
                    {t("numero", { numero: String(l.numero).padStart(4, "0") })} · {date(l.cree_le)}
                  </span>
                  <span className={styles.statut} data-statut={l.statut}>
                    {t(`statuts.${l.statut}`)}
                  </span>
                </p>
                <h3 className={styles.titre}>
                  {l.titre ?? l.mot?.[langue] ?? t("page")} · {ou(l.cible)}
                </h3>
                <p className={styles.type}>
                  {l.genre === "illegal"
                    ? `${t("illicite")} · ${ts(`typesIllicite.${l.type}`)}`
                    : ts(`${l.cible.startsWith("mot:") ? "typesMot" : "typesErreur"}.${l.type}`)}
                </p>
                {l.reponse ? (
                  <p className={styles.reponse} data-statut={l.statut}>
                    <span className={styles.qui}>
                      {l.statut === "refused" ? t("motif") : t("reponse")}
                    </span>
                    {l.reponse}
                  </p>
                ) : null}
                {l.recours ? <Contester genre="signalement" recours={l.recours} /> : null}
              </li>
            ))}
          </ul>
        )}
        <p>
          <Link href="/signaler" prefetch={false} className={styles.lien}>
            {t("signaler")}
          </Link>
        </p>
      </>
    );
  }

  const editeur = (c: Contribution) => {
    const region = regionParId(c.region);
    return region
      ? getPathname({
          locale: langue,
          href: {
            pathname: "/modifier/[region]/[slug]",
            params: { region: region[langue].slug, slug: c.slug },
          },
        })
      : null;
  };

  const vueContributions =
    etat.etat !== "pret" ? (
      signalements
    ) : contributions.length === 0 ? (
      <p className={styles.vide}>{t("videContributions")}</p>
    ) : (
      <ul className={styles.liste}>
        {contributions.map((c) => {
          const lien = editeur(c);
          return (
            <li key={c.id}>
              <p className={styles.meta}>
                <span>{date(c.cree_le)}</span>
                <span className={styles.statut} data-statut={COULEUR[c.statut]}>
                  {t(`contributionsStatuts.${c.statut}`)}
                </span>
              </p>
              <h3 className={styles.titre}>{c.titre}</h3>
              <p className={styles.type}>
                {t("motifContribution")} : {c.motif}
              </p>
              {c.reponse ? (
                <p className={styles.reponse} data-statut={COULEUR[c.statut]}>
                  <span className={styles.qui}>
                    {c.statut === "refused" ? t("motif") : t("reponse")}
                  </span>
                  {c.reponse}
                </p>
              ) : null}
              {c.recours ? <Contester genre="proposition" recours={c.recours} /> : null}
              {c.statut === "published" ? <p className={styles.type}>{t("merci")}</p> : null}
              {(c.statut === "asked" || c.statut === "refused") && lien ? (
                <a className={styles.lien} href={lien}>
                  {t("reprendre")}
                </a>
              ) : null}
            </li>
          );
        })}
      </ul>
    );

  const vueDemandes =
    etat.etat !== "pret" ? (
      signalements
    ) : (
      <>
        {demandes.length === 0 ? (
          <p className={styles.vide}>{t("videDemandes")}</p>
        ) : (
          <ul className={styles.liste}>
            {demandes.map((d) => {
              const region = d.region ? regionParId(d.region) : undefined;
              return (
                <li key={d.id}>
                  <p className={styles.meta}>
                    <span>
                      {date(d.cree_le)} · {t("voix", { n: d.voix })}
                    </span>
                    <span className={styles.statut} data-statut={COULEUR_DEMANDE[d.statut]}>
                      {t(`demandesStatuts.${d.statut}`)}
                    </span>
                  </p>
                  <h3 className={styles.titre}>{d.nom}</h3>
                  {d.reponse ? (
                    <p className={styles.reponse} data-statut="refused">
                      <span className={styles.qui}>{t("motif")}</span>
                      {d.reponse}
                    </p>
                  ) : null}
                  {d.statut === "published" && region && d.slug ? (
                    <Link
                      prefetch={false}
                      className={styles.lien}
                      href={{
                        pathname: "/recettes/[region]/[slug]",
                        params: { region: region[langue].slug, slug: d.slug },
                      }}
                    >
                      {t("voirRecette")}
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
        <p>
          <Link href="/ardoise" prefetch={false} className={styles.lien}>
            {t("voirArdoise")}
          </Link>
        </p>
      </>
    );

  return (
    <>
      {relecteur ? (
        <p>
          {/* Un chargement complet : la relecture a ses propres règles de sécurité (src/proxy.ts). */}
          <a href={getPathname({ locale: langue, href: "/relecture" })} className={styles.lien}>
            {t("relecture")}
          </a>
        </p>
      ) : null}
      <Mesures mesures={mesures.liste} maintenant={mesures.lueLe} langue={langue} />
      <Onglets
        libelle={t("titre")}
        onglets={[
          { id: "signalements", titre: t("signalements"), contenu: signalements },
          {
            id: "contributions",
            titre: t("contributions"),
            contenu: vueContributions,
          },
          { id: "demandes", titre: t("demandes"), contenu: vueDemandes },
        ]}
      />
    </>
  );
}
