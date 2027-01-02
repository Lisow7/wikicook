import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { NOM_DU_SITE } from "@/config/site";
import { ecrireDuree, ecrireDureeRecette, ecrireRepos } from "@/i18n/duree";
import { getPathname, Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { regionParId } from "@/lib/contenu/regions";
import type { Fiche } from "@/lib/contenu/schema";
import { entreeDe } from "@/lib/contenu/schema";
import { ingredientsCourses } from "@/lib/data/courses";
import { entreeParSlug } from "@/lib/data/lexique";
import { photoDe } from "@/lib/data/photos";
import { etatDuSite } from "@/lib/data/site";
import {
  estTraduite,
  ficheParAdresse,
  fichesEnAlerte,
  notesPubliques,
  fichesOriginales,
  recettesRetirees,
  retireeParAdresse,
  type RecetteRetiree,
} from "@/lib/data/recettes";
import {
  adresseAbsolue,
  LOCALE_PARTAGE,
  alternatesOriginale,
  alternatesTraduites,
} from "@/lib/referencement/adresses";
import { ariane } from "@/lib/referencement/ariane";
import { imageDePartage, imagesDeRecette } from "@/lib/referencement/images";
import { recetteJsonLd } from "@/lib/referencement/recette";
import { DonneesStructurees } from "@/components/DonneesStructurees/DonneesStructurees";
import { EnTete } from "@/components/EnTete/EnTete";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { Picto } from "@/components/Etiquette/pictos";
import { Verifiee } from "@/components/Etiquette/Verifiee";
import { Photo } from "@/components/Photo/Photo";
import { Plat } from "@/components/Plat/Plat";
import { ActionsFiche } from "./ActionsFiche";
import { paysDe } from "@/lib/domain/pays";
import { avecArticle } from "@/lib/domain/article";
import { enListe } from "@/lib/domain/cuisine";
import { dureesDe, joursAvant } from "@/lib/domain/choix";
import { bilanDe } from "@/lib/data/etiquettes";
import { Allergenes } from "./Allergenes";
import { QueFaire } from "./Etiquettes";
import { Astuces } from "./Astuces";
import { CorpsRecette, type LiensLexique } from "./CorpsRecette";
import { PourMaTable } from "./PourMaTable";
import { Reprendre } from "./Reprendre";
import { Retiree } from "./Retiree";
import { Vivante } from "./Vivante";
import styles from "./page.module.css";
import corps from "./CorpsRecette.module.css";
import actions from "./ActionsFiche.module.css";

// Pages entièrement statiques : une adresse inconnue donne la page 404.
export const dynamicParams = false;

type Params = { locale: string; region: string; slug: string };

// Appelée une fois par région (la page région, au-dessus, fournit `region`) : seulement ses fiches.
export async function generateStaticParams({
  params,
}: {
  params: { locale: string; region?: string };
}) {
  const langue = params.locale as Locale;
  // Une recette retirée garde son adresse : la page y dit pourquoi.
  return [...(await fichesOriginales()), ...(await recettesRetirees())].flatMap((f) => {
    const region = regionParId(f.region);
    if (!region || (params.region && params.region !== region[langue].slug)) return [];
    return [{ region: region[langue].slug, slug: f.slug }];
  });
}

async function trouver(
  params: Params,
): Promise<
  | { locale: Locale; fiche: Fiche; retiree?: undefined }
  | { locale: Locale; fiche?: undefined; retiree: RecetteRetiree }
> {
  const { locale, region, slug } = params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const fiche = await ficheParAdresse(locale, region, slug);
  if (fiche) return { locale, fiche };
  const retiree = await retireeParAdresse(locale, region, slug);
  if (!retiree) notFound();
  return { locale, retiree };
}

/** Lien d'une fiche dans une langue (le slug de la région est traduit). */
function hrefFiche(fiche: Fiche) {
  const region = regionParId(fiche.region);
  if (!region) throw new Error(`région inconnue : ${fiche.region}`);
  return (langue: Locale) => ({
    pathname: "/recettes/[region]/[slug]" as const,
    params: { region: region[langue].slug, slug: fiche.slug },
  });
}

/** Lien vers le lexique, remplacements et allergènes de chaque ingrédient (CA5.4, CA6.2). */
async function liensLexique(fiche: Fiche, locale: Locale): Promise<LiensLexique> {
  const t = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  const t2 = await getTranslations("Recette");
  const liens: LiensLexique = {};
  for (const i of fiche.ingredients.flatMap((g) => g.liste)) {
    const e = entreeParSlug(entreeDe(i), fiche.langue);
    if (!e) continue;
    const contient = e.allergenes?.contient ?? [];
    liens[i.id] = {
      adresse: getPathname({
        locale,
        href: { pathname: "/lexique/[slug]", params: { slug: e.slug } },
      }),
      nom: e.nom,
      titre: t2("remplacerNom", { nom: avecArticle(e.nom, e.langue) }),
      pour: e.remplacer[0]?.pour,
      options: e.remplacer.map((r) => ({
        texte: r.texte,
        dose:
          r.pour && r.ratio
            ? r.pour === r.ratio
              ? t2("memeQuantite")
              : `${r.pour} → ${r.ratio}`
            : undefined,
        effet: r.effet,
      })),
      allergenes: contient.length > 0 && (
        <span
          className={styles.pictos}
          role="img"
          aria-label={t("contientListe", {
            liste: contient.map((a) => tl(`allergene.${a}`)).join(", "),
          })}
        >
          {contient.map((a) => (
            <span key={a}>
              <Picto nom={a} taille={20} />
              {tl(`allergene.${a}`)}
            </span>
          ))}
        </span>
      ),
    };
  }
  return liens;
}

function Icone({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, fiche, retiree } = await trouver(await params);
  if (retiree) {
    const t = await getTranslations({ locale, namespace: "Recette" });
    return {
      title: retiree.titre,
      description: t("retiree.titre"),
      robots: { index: false, follow: true },
    };
  }
  const reference = adresseAbsolue(hrefFiche(fiche), fiche.langue);
  // Dans la langue du texte : une fiche pas encore traduite se présente en français partout.
  const t = await getTranslations({ locale: fiche.langue, namespace: "Moteurs.recette" });
  const duree = await ecrireDureeRecette(fiche.langue);
  const pays = paysDe(fiche.origine, fiche.langue)[0];
  return {
    title: pays ? t("titre", { plat: fiche.titre, pays }) : t("sansPays", { plat: fiche.titre }),
    description: t("description", {
      accroche: fiche.accroche,
      duree: duree(dureesDe(fiche)),
      n: fiche.portions,
    }),
    // Une seule version existe ? C'est elle que les moteurs doivent retenir (CA14.4).
    alternates: (await estTraduite(fiche))
      ? alternatesTraduites(hrefFiche(fiche), fiche.langue)
      : alternatesOriginale(hrefFiche(fiche), fiche.langue),
    openGraph: {
      type: "article",
      title: fiche.titre,
      description: fiche.accroche,
      url: reference,
      siteName: NOM_DU_SITE,
      locale: LOCALE_PARTAGE[fiche.langue],
      images: [imageDePartage(fiche, photoDe(fiche.slug))],
    },
  };
}

export default async function PageRecette({ params }: { params: Promise<Params> }) {
  const { locale, fiche, retiree } = await trouver(await params);
  setRequestLocale(locale);
  if (retiree) {
    return <Retiree retiree={retiree} region={regionParId(retiree.region)!} locale={locale} />;
  }
  const t = await getTranslations("Recette");
  const region = regionParId(fiche.region);
  if (!region) notFound();
  const alerteAllergene = (await fichesEnAlerte()).has(`${fiche.region}/${fiche.slug}`);
  const { contributions } = await etatDuSite();
  const enPause = contributions === "paused";
  const note = (await notesPubliques()).get(`${fiche.region}/${fiche.slug}`);

  const entete = (
    <EnTete
      bande={`var(--region-${fiche.region})`}
      retour={{
        href: { pathname: "/recettes/[region]", params: { region: region[locale].slug } },
        nom: region[locale].nom,
      }}
      cuisiner={{
        pathname: "/cuisiner/[region]/[slug]",
        params: { region: region[locale].slug, slug: fiche.slug },
      }}
    />
  );

  // Fiche pas encore traduite : son texte d'origine, avec les boutons dans la langue choisie, et un
  // bandeau qui le dit (CA14.4, planche « sans se perdre »).
  const traduite = fiche.langue === locale;

  const url = adresseAbsolue(hrefFiche(fiche), locale);
  const photo = photoDe(fiche.slug);
  const tm = await getTranslations("Moteurs.recette");
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const te = await getTranslations("Etiquettes");
  const bilan = bilanDe(fiche);
  const adresse = (
    pathname:
      "/modifier/[region]/[slug]" | "/signaler/[region]/[slug]" | "/historique/[region]/[slug]",
  ) =>
    getPathname({
      locale,
      href: { pathname, params: { region: region[locale].slug, slug: fiche.slug } },
    });
  const nombre = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const cuisiner = {
    pathname: "/cuisiner/[region]/[slug]",
    params: { region: region[locale].slug, slug: fiche.slug },
  } as const;
  const { preparation_min: preparation, cuisson_min: cuisson } = fiche;
  const duree = await ecrireDuree();
  const repos = (await ecrireRepos())(dureesDe(fiche));
  const veille = joursAvant(dureesDe(fiche));

  return (
    <>
      {entete}
      <main className={styles.page}>
        <Reprendre />
        {traduite ? (
          <>
            <DonneesStructurees
              donnees={recetteJsonLd(fiche, {
                adresse: url,
                images: imagesDeRecette(fiche, photo),
                type: tm(`type.${fiche.type}`),
                portions: tm("portions", { n: fiche.portions }),
                note,
              })}
            />
            <DonneesStructurees
              donnees={ariane([
                [t("accueil"), adresseAbsolue("/", locale)],
                [
                  region[locale].nom,
                  adresseAbsolue(
                    {
                      pathname: "/recettes/[region]",
                      params: { region: region[locale].slug },
                    },
                    locale,
                  ),
                ],
                [fiche.titre, url],
              ])}
            />
          </>
        ) : null}
        <nav aria-label={t("filAriane")} className={styles.ariane}>
          <ol>
            <li>
              <Link href="/">{t("accueil")}</Link>
            </li>
            <li>
              <Link
                href={{ pathname: "/recettes/[region]", params: { region: region[locale].slug } }}
              >
                {region[locale].nom}
              </Link>
            </li>
            <li aria-current="page">{fiche.titre}</li>
          </ol>
        </nav>

        <article
          className={styles.fiche}
          style={{ "--couleur-region": `var(--region-${fiche.region})` } as React.CSSProperties}
        >
          <Vivante portions={fiche.portions}>
            <div className={styles.tete}>
              {photo ? (
                <div className={styles.photo}>
                  <Photo photo={photo} langue={locale} />
                </div>
              ) : (
                <div className={styles.nappe} data-nappe={fiche.region}>
                  <Plat slug={fiche.slug} premier />
                </div>
              )}
              <div className={styles.intro}>
                {alerteAllergene ? (
                  <p className={styles.alerteAllergene} role="note">
                    <svg
                      aria-hidden="true"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 3 2 20h20L12 3zM12 10v4M12 17h.01" />
                    </svg>
                    <span>
                      <strong>{t("allergeneTitre")}</strong> {t("allergeneTexte")}
                    </span>
                  </p>
                ) : null}
                {traduite ? null : (
                  <p className={styles.nonTraduite}>
                    <strong>{t("nonTraduiteTitre")}</strong> {t("nonTraduiteTexte")}
                  </p>
                )}
                <PourMaTable fiche={fiche} bilan={bilan} />
                <div className={styles.titreLigne}>
                  <h1 className={styles.titre} lang={fiche.langue}>
                    {fiche.titre}
                  </h1>
                  {fiche.statut === "verifiee" ? <Verifiee le={fiche.verifieeLe} /> : null}
                </div>
                <p className={styles.accroche} lang={fiche.langue}>
                  {fiche.accroche}
                </p>
                <ul className={`${etiquette.liste} ${styles.reperes}`} aria-label={t("enBref")}>
                  <li>
                    <Etiquette genre="pratique" picto={<Picto nom="horloge" />}>
                      <span aria-hidden="true" className={styles.total}>
                        {duree(preparation + cuisson)}
                      </span>
                      <span aria-hidden="true" className={styles.detail}>
                        {[preparation, cuisson].filter(Boolean).map(duree).join(" + ")}
                      </span>
                      <span className={styles.lecteur}>
                        {t("durees", { preparation, cuisson })}
                      </span>
                      {repos && ` ${repos}`}
                    </Etiquette>
                  </li>
                  <li>
                    <Etiquette genre="pratique">{t(`niveaux.${fiche.niveau}`)}</Etiquette>
                  </li>
                  <li>
                    <Etiquette genre="pratique">
                      <span aria-hidden="true">{"€".repeat(fiche.prix)}</span>
                      <span className={styles.lecteur}>
                        {t("prix")} : {t(`prixNiveaux.${fiche.prix}`)}
                      </span>
                    </Etiquette>
                  </li>
                  {bilan.regime && (
                    <li>
                      <Etiquette genre="regime" picto={<Picto nom="feuille" />}>
                        {te(bilan.regime)}
                      </Etiquette>
                    </li>
                  )}
                  {note && (
                    <li>
                      <Etiquette genre="pratique">
                        <span aria-hidden="true">
                          ★ {nombre.format(note.moyenne)} ({note.avis})
                        </span>
                        <span className={styles.lecteur}>
                          {t("noteMoyenne", {
                            moyenne: nombre.format(note.moyenne),
                            avis: note.avis,
                          })}
                        </span>
                      </Etiquette>
                    </li>
                  )}
                </ul>
                {bilan.alcool.length > 0 && (
                  <QueFaire cle="alcool" ids={bilan.alcool} className={etiquette.bouton}>
                    <Etiquette genre="touche" picto={<Picto nom="bouteille" />}>
                      {te("alcool")}
                    </Etiquette>
                  </QueFaire>
                )}
                {veille > 0 && <p className={styles.veille}>{t("veille", { n: veille })}</p>}
                {/* Mode cuisine (F3) : dans le menu du bas sur téléphone, ici dès 600 px. Pas de
                    préchargement : son JS (étoiles et anti-robot compris) compterait dans le
                    budget de la fiche. */}
                <div className={styles.barre}>
                  <Link prefetch={false} href={cuisiner} className={styles.cuisinerBouton}>
                    {t("cuisinerPasAPas")}
                    <span aria-hidden="true">→</span>
                  </Link>
                  <ActionsFiche
                    region={fiche.region}
                    slug={fiche.slug}
                    titre={fiche.titre}
                    langue={fiche.langue}
                    portions={fiche.portions}
                    ingredients={ingredientsCourses(fiche)}
                    courses={getPathname({
                      locale,
                      href: { pathname: "/carnet", query: { onglet: "courses" } },
                    })}
                  >
                    <li>
                      <a href={adresse("/modifier/[region]/[slug]")}>
                        <Icone>
                          <path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" />
                        </Icone>
                        {t("modifier")}
                        <small>{t("modifierAide")}</small>
                      </a>
                    </li>
                    <li>
                      <a href={adresse("/signaler/[region]/[slug]")}>
                        <Icone>
                          <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
                        </Icone>
                        {t("signaler")}
                        <small>{t("signalerAide")}</small>
                      </a>
                    </li>
                    <li>
                      <a href={adresse("/historique/[region]/[slug]")}>
                        <Icone>
                          <path d="M4 12a8 8 0 1 0 2.5-5.8L4 8M4 4v4h4M12 8v4l3 2" />
                        </Icone>
                        {t("historique")}
                        <small>{t("historiqueAide")}</small>
                      </a>
                    </li>
                    <li>
                      <button type="button" popoverTarget="sources">
                        <Icone>
                          <circle cx="12" cy="12" r="8.5" />
                          <path d="M12 11v5M12 8h.01" />
                        </Icone>
                        {t("sources")}
                        <small>
                          {t("nbSources", {
                            n: fiche.sources.length,
                            niveaux: [...new Set(fiche.sources.map((x) => x.niveau))]
                              .sort()
                              .join(", "),
                          })}
                        </small>
                      </button>
                    </li>
                  </ActionsFiche>
                </div>
              </div>
              <div className={styles.allergenes}>
                <Allergenes fiche={fiche} bilan={bilan} />
              </div>
            </div>

            <CorpsRecette
              lexique={await liensLexique(fiche, locale)}
              fiche={{
                id: `${fiche.region}/${fiche.slug}`,
                langue: fiche.langue,
                portions: fiche.portions,
                ingredients: fiche.ingredients,
                temps: fiche.temps,
              }}
              materiel={
                fiche.materiel.length > 0 && (
                  <section aria-labelledby="titre-materiel">
                    <h3 id="titre-materiel" className={corps.groupe}>
                      {t("materiel")}
                    </h3>
                    <p className={corps.materiel} lang={fiche.langue}>
                      {enListe(fiche.materiel)}
                    </p>
                  </section>
                )
              }
              astuces={<Astuces fiche={fiche} />}
            />

            {/* Là où l'on arrive après avoir lu ou cuisiné ; le menu « Plus » les garde aussi. En pause
                (« Gestion »), il ne reste que « Signaler ». */}
            <section className={styles.erreur} aria-labelledby="titre-erreur">
              <h2 id="titre-erreur">{t(enPause ? "pauseTitre" : "erreurTitre")}</h2>
              <p>{t(enPause ? "pauseTexte" : "erreurTexte")}</p>
              {contributions === "review" ? <p>{t("toutRelire")}</p> : null}
              <div>
                <a href={adresse("/signaler/[region]/[slug]")}>{t("signaler")}</a>
                {enPause ? null : (
                  <a href={adresse("/modifier/[region]/[slug]")}>{t("modifier")}</a>
                )}
              </div>
            </section>

            {/* Ouvertes depuis « Plus » ; toujours imprimées. */}
            <section
              id="sources"
              popover="auto"
              aria-labelledby="titre-sources"
              className={`${actions.plus} ${styles.sources}`}
            >
              <div>
                <h2 id="titre-sources">{t("sources")}</h2>
                <button
                  type="button"
                  className={actions.icone}
                  popoverTarget="sources"
                  popoverTargetAction="hide"
                  aria-label={t("fermer")}
                >
                  <Icone>
                    <path d="M6 6l12 12M18 6L6 18" />
                  </Icone>
                </button>
              </div>
              <ul>
                {fiche.sources.map((x) => (
                  <li key={x.url}>
                    <a href={x.url} rel="noopener noreferrer external">
                      {x.titre}
                    </a>
                    <span className={styles.meta}>
                      {x.auteur} · {t("niveauSource", { niveau: x.niveau })} ·{" "}
                      {t("consulteLe", { date: date.format(new Date(x.consulte_le)) })}
                    </span>
                  </li>
                ))}
              </ul>
              <p className={styles.meta}>{t("niveauxSources")}</p>
            </section>
          </Vivante>
        </article>
      </main>
      <PiedDePage memePage={hrefFiche(fiche)(locale === "fr" ? "en" : "fr")} />
    </>
  );
}
