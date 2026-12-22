"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Carre } from "@/components/Etiquette/Carre";
import { Dessin } from "@/components/Navigation/Dessin";
import { Link, useRouter } from "@/i18n/navigation";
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
import { Cote, LISTES, type IdListe } from "./Cote";
import { Synchro } from "./Synchro";
import styles from "./carnet.module.css";

type Message = { texte: string; annuler?: () => void };

const nouvelId = () => Math.random().toString(36).slice(2, 10);

const Croix = ({ taille }: { taille: number }) => (
  <Dessin taille={taille}>
    <path d="M6 6l12 12M18 6 6 18" />
  </Dessin>
);

function LienRecette({
  r,
  locale,
  suite,
}: {
  r: RecetteGardee;
  locale: Locale;
  /** Ajouté après la région : date et nombre de personnes. */
  suite?: string;
}) {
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
      <span className={styles.nom}>
        <Carre region={r.region} />
        {r.titre}
      </span>
      <span className={styles.meta}>{[region[locale].nom, suite].filter(Boolean).join(" · ")}</span>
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
 * Le carnet : favoris, collections, courses, déjà cuisinés (planche J4, A2 à B4). Sur téléphone,
 * quatre compteurs puis « Moi », et chaque liste sur son écran (planche F16, D2) ; dès 900 px, les
 * compteurs restent à gauche de la liste (planche F12, E1). La liste ouverte est dans l'adresse :
 * le bouton retour du téléphone marche.
 * Tout est lu et écrit sur l'appareil ; rien ne part au serveur sans compte (CA7.3).
 * `children` : la rubrique « Moi », rendue par le serveur.
 */
export function Carnet({ children }: { children: ReactNode }) {
  const t = useTranslations("Carnet");
  const locale = useLocale() as Locale;
  const router = useRouter();
  const params = useSearchParams();
  const vue = LISTES.find((id) => id === params.get("onglet")) ?? null;
  const ouverte = vue === "collections" ? params.get("collection") : null;
  const [carnet, setCarnet] = useState<DonneesCarnet | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [nomCollection, setNomCollection] = useState("");
  const [article, setArticle] = useState("");

  useEffect(() => {
    let actif = true;
    void lireCarnet().then((c) => {
      if (actif) setCarnet(c);
    });
    oublierNouveau();
    const arreter = ecouter(setCarnet);
    return () => {
      actif = false;
      arreter();
    };
  }, []);

  // Changer de liste, c'est changer d'écran : le clavier et les lecteurs d'écran suivent.
  const titrePage = useRef<HTMLHeadingElement>(null);
  const titreListe = useRef<HTMLHeadingElement>(null);
  const ecran = `${vue}/${ouverte}`;
  const precedent = useRef(ecran);
  useEffect(() => {
    if (precedent.current === ecran) return;
    precedent.current = ecran;
    (vue ? titreListe : titrePage).current?.focus({ preventScroll: true });
  }, [ecran, vue]);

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

  const cote = (nombres?: Record<IdListe, number>) => (
    <Cote ref={titrePage} vue={vue} nombres={nombres}>
      {children}
      <Synchro />
    </Cote>
  );

  if (!carnet || !liste) {
    return (
      <>
        {cote()}
        <p className={styles.panneau} role="status">
          {t("chargement")}
        </p>
      </>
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
    router.replace({ pathname: "/carnet", query: { onglet: "collections" } });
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
          <Dessin taille={20}>
            <path d="M7 4h10v3H7zM6 7h12v12a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z" />
          </Dessin>
        </button>
      )}
    </li>
  );

  const formulaireArticle = (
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
            <ul className={styles.liste}>
              {favoris.map(([id, f]) => (
                <li key={id} className={styles.recette}>
                  <LienRecette r={f} locale={locale} />
                  <button
                    type="button"
                    className={styles.marque}
                    aria-label={t("retirerFavori", { titre: f.titre })}
                    onClick={() => retirerFavori(id)}
                  >
                    <Dessin>
                      <path d="M7 4h10v17l-5-3.5L7 21z" fill="currentColor" />
                    </Dessin>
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
        {ouverteCol.fiches.length === 0 ? (
          <p className={styles.aide}>{t("collectionVide")}</p>
        ) : (
          <ul className={styles.liste}>
            {ouverteCol.fiches.map((id) => {
              const r = recetteConnue(id);
              if (!r) return null;
              return (
                <li key={id} className={styles.recette}>
                  <LienRecette r={r} locale={locale} />
                  <button
                    type="button"
                    className={styles.icone}
                    aria-label={t("retirerDeCollection", { titre: r.titre })}
                    onClick={() => retirerDeCollection(ouverte!, id)}
                  >
                    <Croix taille={18} />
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
                  <Link
                    prefetch={false}
                    className={styles.collection}
                    aria-label={t("ouvrirCollection", { nom: col.nom })}
                    href={{
                      pathname: "/carnet",
                      query: { onglet: "collections", collection: cle },
                    }}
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
                      ›
                    </span>
                  </Link>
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
          {formulaireArticle}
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
                    <Croix taille={16} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <p className={styles.compte} role="status">
            {t("restants", { n: liste.restants })}
          </p>
          <div className={styles.rayons}>
            {liste.rayons.map((r) => (
              <section key={r.rayon} aria-labelledby={`rayon-${r.rayon}`}>
                <h3 id={`rayon-${r.rayon}`} className={styles.rubrique}>
                  <span>{t(`rayons.${r.rayon}`)}</span>
                  <span>{r.articles.length}</span>
                </h3>
                <ul className={styles.liste}>{r.articles.map(ligneArticle)}</ul>
              </section>
            ))}
          </div>
          {liste.placard.length > 0 && (
            <section aria-labelledby="rayon-placard" className={styles.pasImprime}>
              <h3 id="rayon-placard" className={styles.rubrique}>
                <span>{t("dansPlacard")}</span>
                <span>{liste.placard.length}</span>
              </h3>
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
          {formulaireArticle}
          {nbCoches > 0 && (
            <button type="button" className={styles.lienBouton} onClick={viderCoches}>
              {t("viderCoches")}
            </button>
          )}
        </>
      ),
    cuisine: (
      <>
        {cuisinees.length === 0 ? (
          <Vide titre={t("cuisineVideTitre")} texte={t("cuisineVideTexte")} />
        ) : (
          <ul className={styles.liste}>
            {cuisinees.map(([id, c]) => (
              <li key={id} className={styles.recette}>
                <LienRecette
                  r={c}
                  locale={locale}
                  suite={t("cuisineLigne", { date: date.format(c.derniere), n: c.personnes })}
                />
                <span className={styles.quantite}>{t("fois", { n: c.fois })}</span>
              </li>
            ))}
          </ul>
        )}
      </>
    ),
  } satisfies Record<IdListe, React.ReactNode>;

  /** Sans liste choisie, l'ordinateur montre les favoris ; le téléphone, les compteurs seuls. */
  const affichee = vue ?? "favoris";

  return (
    <>
      {cote({
        favoris: favoris.length,
        collections: collections.length,
        courses: liste.restants,
        cuisine: cuisinees.length,
      })}
      <section className={styles.panneau} data-ferme={!vue || undefined} aria-labelledby="liste">
        <Link
          prefetch={false}
          href={
            ouverteCol
              ? { pathname: "/carnet", query: { onglet: "collections" } }
              : { pathname: "/carnet" }
          }
          className={styles.retour}
          data-collection={!!ouverteCol || undefined}
        >
          <Dessin taille={20}>
            <path d="M15 5l-7 7 7 7" />
          </Dessin>
          {ouverteCol ? t("toutesCollections") : t("titre")}
        </Link>
        <div className={styles.haut}>
          <h2 id="liste" ref={titreListe} tabIndex={-1}>
            {ouverteCol ? ouverteCol.nom : t(affichee)}
          </h2>
          {affichee === "favoris" && favoris.length > 0 && (
            <p className={styles.compte}>{t("nbRecettes", { n: favoris.length })}</p>
          )}
          {affichee === "courses" && nbArticles > 0 && (
            <div className={styles.actions}>
              <button type="button" onClick={() => void partager()}>
                <Dessin taille={20}>
                  <path d="M12 15V4M8 7l4-4 4 4M5 12v8h14v-8" />
                </Dessin>
                {t("partager")}
              </button>
              <button type="button" onClick={() => window.print()} className={styles.imprimer}>
                <Dessin taille={20}>
                  <path d="M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z" />
                </Dessin>
                {t("imprimer")}
              </button>
            </div>
          )}
        </div>
        {panneaux[affichee]}
      </section>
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
