"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Onglets } from "@/components";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { oublierNouveau } from "@/lib/appareil/pastille";
import {
  ecouter,
  lireCarnet,
  modifier,
  poser,
  valeur,
  vivants,
  type Carnet as DonneesCarnet,
  type RecetteGardee,
  type Rayon,
} from "@/lib/appareil/carnet";
import { REGIONS } from "@/lib/contenu/regions";
import { listeDeCourses, listeEnTexte, type ArticleCourses } from "@/lib/domain/courses";
import { Synchro } from "./Synchro";
import styles from "./carnet.module.css";

const ONGLETS = ["favoris", "collections", "courses", "cuisine"] as const;
type IdOnglet = (typeof ONGLETS)[number];

type Message = { texte: string; annuler?: () => void };

const nouvelId = () => Math.random().toString(36).slice(2, 10);

function LienRecette({ r, locale }: { r: RecetteGardee; locale: Locale }) {
  const region = REGIONS.find((x) => x.id === r.region);
  if (!region) return <span className={styles.nom}>{r.titre}</span>;
  return (
    <Link
      href={{
        pathname: "/recettes/[region]/[slug]",
        params: { region: region[locale].slug, slug: r.slug },
      }}
      className={styles.lienRecette}
      prefetch={false}
    >
      <span className={styles.nom}>{r.titre}</span>
      <span className={styles.meta}>{region[locale].nom}</span>
    </Link>
  );
}

const Vide = ({
  titre,
  texte,
  children,
}: {
  titre: string;
  texte: string;
  children?: React.ReactNode;
}) => (
  <div className={styles.vide}>
    <p className={styles.videTitre}>{titre}</p>
    <p>{texte}</p>
    {children}
  </div>
);

/**
 * Le carnet (planche J4, A2 à B4) : favoris, collections, courses, déjà cuisiné.
 * Tout est lu et écrit sur l'appareil ; rien ne part au serveur sans compte (CA7.3).
 * `children` : la rubrique « Moi », rendue par le serveur mais affichée avec le reste, pour
 * qu'elle ne soit pas poussée vers le bas quand le carnet arrive (CLS).
 */
export function Carnet({ children }: { children: React.ReactNode }) {
  const t = useTranslations("Carnet");
  const locale = useLocale() as Locale;
  const [carnet, setCarnet] = useState<DonneesCarnet | null>(null);
  const [initial, setInitial] = useState<IdOnglet>("favoris");
  const [message, setMessage] = useState<Message | null>(null);
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [nomCollection, setNomCollection] = useState("");
  const [article, setArticle] = useState("");

  useEffect(() => {
    let actif = true;
    void lireCarnet().then((c) => {
      if (!actif) return;
      const onglet = new URLSearchParams(window.location.search).get("onglet");
      if (ONGLETS.includes(onglet as IdOnglet)) setInitial(onglet as IdOnglet);
      setCarnet(c);
    });
    oublierNouveau();
    const arreter = ecouter(setCarnet);
    return () => {
      actif = false;
      arreter();
    };
  }, []);

  useEffect(() => {
    if (!message) return;
    const minuterie = setTimeout(() => setMessage(null), 6000);
    return () => clearTimeout(minuterie);
  }, [message]);

  const favoris = useMemo(
    () => (carnet ? vivants(carnet, "favori").sort((a, b) => b[1].ajouteLe - a[1].ajouteLe) : []),
    [carnet],
  );
  const collections = useMemo(
    () =>
      carnet
        ? vivants(carnet, "collection").sort((a, b) => a[1].nom.localeCompare(b[1].nom, locale))
        : [],
    [carnet, locale],
  );
  const cuisinees = useMemo(
    () => (carnet ? vivants(carnet, "cuisine").sort((a, b) => b[1].derniere - a[1].derniere) : []),
    [carnet],
  );
  const recettesCourses = useMemo(
    () =>
      carnet
        ? vivants(carnet, "courses").sort((a, b) => a[1].titre.localeCompare(b[1].titre, locale))
        : [],
    [carnet, locale],
  );
  const liste = useMemo(() => (carnet ? listeDeCourses(carnet, locale) : null), [carnet, locale]);

  if (!carnet || !liste) {
    return (
      <p className={styles.chargement} role="status">
        {t("chargement")}
      </p>
    );
  }

  /** Modification affichée tout de suite, puis écrite sur l'appareil (l'écriture prévient la page). */
  function changer(transformer: (c: DonneesCarnet, maintenant: number) => DonneesCarnet) {
    setCarnet((c) => (c ? transformer(c, Date.now()) : c));
    void modifier(transformer);
  }

  // Une fiche connue du carnet (favori, courses ou cuisinée) : son titre et sa région.
  const recetteConnue = (id: string): RecetteGardee | null =>
    valeur(carnet, "favori", id) ?? valeur(carnet, "courses", id) ?? valeur(carnet, "cuisine", id);

  function retirerFavori(id: string) {
    const avant = valeur(carnet!, "favori", id);
    changer((c, m) => poser(c, "favori", id, null, m));
    setMessage({
      texte: t("retiree"),
      annuler: avant ? () => changer((c, m) => poser(c, "favori", id, avant, m)) : undefined,
    });
  }

  function creerCollection(e: FormEvent) {
    e.preventDefault();
    const nom = nomCollection.trim().slice(0, 60);
    if (!nom) return;
    changer((c, m) => poser(c, "collection", nouvelId(), { nom, fiches: [] }, m));
    setNomCollection("");
  }

  function supprimerCollection(cle: string) {
    const avant = valeur(carnet!, "collection", cle);
    if (!avant) return;
    setOuverte(null);
    changer((c, m) => poser(c, "collection", cle, null, m));
    setMessage({
      texte: t("collectionSupprimee", { nom: avant.nom }),
      annuler: () => changer((c, m) => poser(c, "collection", cle, avant, m)),
    });
  }

  function retirerDeCollection(cle: string, id: string) {
    changer((c, m) => {
      const col = valeur(c, "collection", cle);
      return col
        ? poser(c, "collection", cle, { ...col, fiches: col.fiches.filter((f) => f !== id) }, m)
        : c;
    });
  }

  function retirerDesCourses(id: string) {
    const avant = valeur(carnet!, "courses", id);
    changer((c, m) => poser(c, "courses", id, null, m));
    if (avant)
      setMessage({
        texte: t("retirerDesCourses", { titre: avant.titre }),
        annuler: () => changer((c, m) => poser(c, "courses", id, avant, m)),
      });
  }

  function cocher(a: ArticleCourses, coche: boolean) {
    changer((c, m) => poser(c, "coche", a.cle, coche ? true : null, m));
  }

  function placard(a: ArticleCourses, dedans: boolean) {
    if (!a.entree) return;
    const entree = a.entree;
    changer((c, m) => poser(c, "placard", entree, dedans, m));
  }

  function ajouterArticle(e: FormEvent) {
    e.preventDefault();
    const nom = article.trim().slice(0, 80);
    if (!nom) return;
    changer((c, m) => poser(c, "libre", nouvelId(), { nom }, m));
    setArticle("");
  }

  function viderCoches() {
    changer((c, m) => {
      let n = c;
      for (const r of liste!.rayons)
        for (const a of r.articles)
          if (a.coche) {
            n = poser(n, "coche", a.cle, null, m);
            if (a.cle.startsWith("libre:")) n = poser(n, "libre", a.cle.slice(6), null, m);
            else if (a.entree) n = poser(n, "placard", a.entree, true, m);
          }
      return n;
    });
  }

  async function partager() {
    const noms = Object.fromEntries(
      (["fruits-et-legumes", "herbes-et-epices", "ingredients", "autre"] as Rayon[]).map((r) => [
        r,
        t(`rayons.${r}`),
      ]),
    ) as Record<Rayon, string>;
    const texte = listeEnTexte(liste!, noms, t("aGouter"));
    if (navigator.share) {
      try {
        await navigator.share({ title: t("titrePartage"), text: texte });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(texte);
      setMessage({ texte: t("listeCopiee") });
    } catch {
      setMessage({ texte: t("partageImpossible") });
    }
  }

  const date = new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" });
  const nbCoches = liste.rayons.reduce((n, r) => n + r.articles.filter((a) => a.coche).length, 0);
  const nbArticles = liste.rayons.reduce((n, r) => n + r.articles.length, 0);

  const ligneArticle = (a: ArticleCourses) => (
    <li key={a.cle} className={styles.article}>
      <label>
        <input type="checkbox" checked={a.coche} onChange={(e) => cocher(a, e.target.checked)} />
        <span className={styles.articleNom}>
          <span>{a.nom}</span>
          {(a.recettes.length > 1 || a.facultatif) && (
            <span className={styles.meta}>
              {[
                a.recettes.length > 1 ? a.recettes.join(" + ") : "",
                a.facultatif ? t("facultatif") : "",
              ]
                .filter(Boolean)
                .join(" · ")}
            </span>
          )}
        </span>
        <span className={styles.quantite}>{a.aGouter ? t("aGouter") : a.quantite}</span>
      </label>
      {a.entree && (
        <button
          type="button"
          className={styles.icone}
          aria-label={t("mettreAuPlacard", { nom: a.nom })}
          onClick={() => placard(a, true)}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          >
            <path d="M7 4h10v3H7zM6 7h12v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z" />
          </svg>
        </button>
      )}
    </li>
  );

  const ouverteCol = ouverte ? valeur(carnet, "collection", ouverte) : null;

  const panneaux = {
    favoris: (
      <>
        {favoris.length === 0 ? (
          <Vide titre={t("favorisVideTitre")} texte={t("favorisVideTexte")}>
            <Link prefetch={false} href="/recherche" className={styles.boutonPlein}>
              {t("trouver")}
            </Link>
          </Vide>
        ) : (
          <>
            <p className={styles.compte}>{t("nbRecettes", { n: favoris.length })}</p>
            <ul className={styles.liste}>
              {favoris.map(([id, f]) => (
                <li
                  key={id}
                  className={styles.recette}
                  style={{ "--couleur-region": `var(--region-${f.region})` } as React.CSSProperties}
                >
                  <LienRecette r={f} locale={locale} />
                  <button
                    type="button"
                    className={styles.marque}
                    aria-label={t("retirerFavori", { titre: f.titre })}
                    onClick={() => retirerFavori(id)}
                  >
                    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24">
                      <path
                        d="M7 4h10v17l-5-3.5L7 21z"
                        fill="currentColor"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          </>
        )}
      </>
    ),
    collections: ouverteCol ? (
      <>
        <button type="button" className={styles.lienRetour} onClick={() => setOuverte(null)}>
          ← {t("toutesCollections")}
        </button>
        <h2 className={styles.titreCollection}>{ouverteCol.nom}</h2>
        {ouverteCol.fiches.length === 0 ? (
          <p className={styles.aide}>{t("collectionVide")}</p>
        ) : (
          <ul className={styles.liste}>
            {ouverteCol.fiches.map((id) => {
              const r = recetteConnue(id);
              if (!r) return null;
              return (
                <li
                  key={id}
                  className={styles.recette}
                  style={{ "--couleur-region": `var(--region-${r.region})` } as React.CSSProperties}
                >
                  <LienRecette r={r} locale={locale} />
                  <button
                    type="button"
                    className={styles.icone}
                    aria-label={t("retirerDeCollection", { titre: r.titre })}
                    onClick={() => retirerDeCollection(ouverte!, id)}
                  >
                    <svg
                      aria-hidden="true"
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <button
          type="button"
          className={styles.lienDanger}
          onClick={() => supprimerCollection(ouverte!)}
        >
          {t("supprimerCollection")}
        </button>
      </>
    ) : (
      <>
        {collections.length === 0 ? (
          <p className={styles.aide}>{t("collectionsVide")}</p>
        ) : (
          <ul className={styles.liste}>
            {collections.map(([cle, col]) => {
              const regions = [...new Set(col.fiches.map((f) => f.split("/")[0]))].slice(0, 4);
              return (
                <li key={cle}>
                  <button
                    type="button"
                    className={styles.collection}
                    aria-label={t("ouvrirCollection", { nom: col.nom })}
                    onClick={() => setOuverte(cle)}
                  >
                    <span className={styles.vignette} aria-hidden="true">
                      {(regions.length ? regions : ["vide"]).map((r) => (
                        <span
                          key={r}
                          style={{
                            background: r === "vide" ? "var(--surface-2)" : `var(--region-${r})`,
                          }}
                        />
                      ))}
                    </span>
                    <span className={styles.collectionTexte}>
                      <span className={styles.nom}>{col.nom}</span>
                      <span className={styles.meta}>
                        {t("nbRecettes", { n: col.fiches.length })}
                        {col.fiches.length > 0 &&
                          ` · ${col.fiches
                            .slice(0, 2)
                            .map((f) => recetteConnue(f)?.titre)
                            .filter(Boolean)
                            .join(", ")}`}
                      </span>
                    </span>
                    <span aria-hidden="true" className={styles.fleche}>
                      →
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
        <form onSubmit={creerCollection} className={styles.formulaire}>
          <label htmlFor="carnet-nouvelle">{t("nouvelleCollection")}</label>
          <div>
            <input
              id="carnet-nouvelle"
              value={nomCollection}
              maxLength={60}
              placeholder={t("nouvelleExemple")}
              onChange={(e) => setNomCollection(e.target.value)}
            />
            <button type="submit">{t("creer")}</button>
          </div>
        </form>
        <p className={styles.aide}>{t("collectionsAide")}</p>
      </>
    ),
    courses:
      recettesCourses.length === 0 && nbArticles === 0 ? (
        <>
          <Vide titre={t("coursesVideTitre")} texte={t("coursesVideTexte")} />
          <form onSubmit={ajouterArticle} className={styles.formulaire}>
            <label htmlFor="carnet-article">{t("ajouterArticle")}</label>
            <div>
              <input
                id="carnet-article"
                value={article}
                maxLength={80}
                placeholder={t("ajouterArticleExemple")}
                onChange={(e) => setArticle(e.target.value)}
              />
              <button type="submit">{t("ajouter")}</button>
            </div>
          </form>
        </>
      ) : (
        <>
          {recettesCourses.length > 0 && (
            <ul className={styles.puces} aria-label={t("coursesRecettes")}>
              {recettesCourses.map(([id, r]) => (
                <li key={id}>
                  {t("pourN", { titre: r.titre, n: r.personnes })}
                  <button
                    type="button"
                    aria-label={t("retirerDesCourses", { titre: r.titre })}
                    onClick={() => retirerDesCourses(id)}
                  >
                    <svg
                      aria-hidden="true"
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                    >
                      <path d="M6 6l12 12M18 6 6 18" />
                    </svg>
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className={styles.compte} role="status">
            {t("restants", { n: liste.restants })}
          </p>
          {liste.rayons.map((r) => (
            <section key={r.rayon} aria-labelledby={`rayon-${r.rayon}`}>
              <h2 id={`rayon-${r.rayon}`} className={styles.rubrique}>
                <span>{t(`rayons.${r.rayon}`)}</span>
                <span>{r.articles.length}</span>
              </h2>
              <ul className={styles.liste}>{r.articles.map(ligneArticle)}</ul>
            </section>
          ))}
          {liste.placard.length > 0 && (
            <section aria-labelledby="rayon-placard">
              <h2 id="rayon-placard" className={styles.rubrique}>
                <span>{t("dansPlacard")}</span>
                <span>{liste.placard.length}</span>
              </h2>
              <p className={styles.aide}>{t("placardAide")}</p>
              <ul className={styles.placard}>
                {liste.placard.map((a) => (
                  <li key={a.cle}>
                    <button
                      type="button"
                      aria-label={t("remettre", { nom: a.nom })}
                      onClick={() => placard(a, false)}
                    >
                      {a.nom}
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <form onSubmit={ajouterArticle} className={styles.formulaire}>
            <label htmlFor="carnet-article">{t("ajouterArticle")}</label>
            <div>
              <input
                id="carnet-article"
                value={article}
                maxLength={80}
                placeholder={t("ajouterArticleExemple")}
                onChange={(e) => setArticle(e.target.value)}
              />
              <button type="submit">{t("ajouter")}</button>
            </div>
          </form>
          <div className={styles.actions}>
            <button type="button" className={styles.boutonContour} onClick={() => void partager()}>
              {t("partager")}
            </button>
            {nbCoches > 0 && (
              <button type="button" className={styles.boutonContour} onClick={viderCoches}>
                {t("viderCoches")}
              </button>
            )}
          </div>
        </>
      ),
    cuisine: (
      <>
        <p className={styles.aide}>{t("cuisineAide")}</p>
        {cuisinees.length === 0 ? (
          <Vide titre={t("cuisineVideTitre")} texte={t("cuisineVideTexte")} />
        ) : (
          <ul className={styles.liste}>
            {cuisinees.map(([id, c]) => (
              <li
                key={id}
                className={styles.recette}
                style={{ "--couleur-region": `var(--region-${c.region})` } as React.CSSProperties}
              >
                <span className={styles.lienRecetteBloc}>
                  <LienRecette r={c} locale={locale} />
                  <span className={styles.meta}>
                    {t("cuisineLigne", { date: date.format(c.derniere), n: c.personnes })}
                  </span>
                </span>
                <span className={styles.quantite}>{t("fois", { n: c.fois })}</span>
              </li>
            ))}
          </ul>
        )}
      </>
    ),
  } satisfies Record<IdOnglet, React.ReactNode>;

  const nombres: Record<IdOnglet, number> = {
    favoris: favoris.length,
    collections: collections.length,
    courses: liste.restants,
    cuisine: cuisinees.length,
  };

  return (
    <>
      <Synchro />
      <Onglets
        key={initial}
        libelle={t("onglets")}
        initial={initial}
        onglets={ONGLETS.map((id) => ({
          id,
          titre: t(id),
          nombre: nombres[id],
          contenu: panneaux[id],
        }))}
      />
      {children}
      <div className={styles.toast} role="status">
        {message && (
          <p>
            <span>{message.texte}</span>
            {message.annuler && (
              <button
                type="button"
                onClick={() => {
                  message.annuler?.();
                  setMessage(null);
                }}
              >
                {t("annuler")}
              </button>
            )}
          </p>
        )}
      </div>
    </>
  );
}
