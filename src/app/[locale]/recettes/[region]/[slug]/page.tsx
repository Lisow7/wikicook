import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { NOM_DU_SITE, URL_DU_SITE } from "@/config/site";
import { getPathname, Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { regionParId } from "@/lib/contenu/regions";
import type { Fiche } from "@/lib/contenu/schema";
import { entreeDe } from "@/lib/contenu/schema";
import { entreeParSlug } from "@/lib/data/lexique";
import {
  ficheParAdresse,
  fichesEnAlerte,
  notesPubliques,
  toutesLesFiches,
} from "@/lib/data/recettes";
import { etoilesPleines } from "@/lib/domain/note";
import { adresseAbsolue, alternatesOriginale } from "@/lib/referencement/adresses";
import { recetteJsonLd, serialiserJsonLd } from "@/lib/referencement/recette";
import { EnTete } from "@/components/EnTete/EnTete";
import type { IngredientCourses, Rayon } from "@/lib/appareil/carnet";
import { ActionsFiche } from "./ActionsFiche";
import { GarderFiche } from "./GarderFiche";
import { CorpsRecette, type LiensLexique } from "./CorpsRecette";
import { Reprendre } from "./Reprendre";
import styles from "./page.module.css";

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
  return (await toutesLesFiches()).flatMap((f) => {
    const region = regionParId(f.region);
    if (!region || (params.region && params.region !== region[langue].slug)) return [];
    return [{ region: region[langue].slug, slug: f.slug }];
  });
}

async function trouver(params: Params): Promise<{ locale: Locale; fiche: Fiche }> {
  if (!hasLocale(routing.locales, params.locale)) notFound();
  const fiche = await ficheParAdresse(params.locale, params.region, params.slug);
  if (!fiche) notFound();
  return { locale: params.locale, fiche };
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

/** Lien vers le lexique et remplacements de chaque ingrédient (CA5.4, CA6.2). */
function liensLexique(fiche: Fiche): LiensLexique {
  const liens: LiensLexique = {};
  for (const i of fiche.ingredients.flatMap((g) => g.liste)) {
    const e = entreeParSlug(entreeDe(i));
    if (!e) continue;
    liens[i.id] = {
      slug: e.slug,
      nom: e.nom,
      pour: e.remplacer[0]?.pour,
      options: e.remplacer.map((r) => ({
        texte: r.texte,
        dose: r.pour && r.ratio ? `${r.pour} → ${r.ratio}` : undefined,
        effet: r.effet,
      })),
    };
  }
  return liens;
}

/** Ce que « Aux courses » range dans la liste : rayon et placard viennent du lexique (CA7.2). */
function ingredientsCourses(fiche: Fiche): IngredientCourses[] {
  return fiche.ingredients.flatMap((g) =>
    g.liste.map((i) => {
      const e = entreeParSlug(entreeDe(i));
      const rayon: Rayon =
        e?.categorie === "fruits-et-legumes" ||
        e?.categorie === "herbes-et-epices" ||
        e?.categorie === "ingredients"
          ? e.categorie
          : "autre";
      return {
        entree: entreeDe(i),
        nom: i.nom,
        ...(i.pluriel ? { pluriel: i.pluriel } : {}),
        quantite: i.quantite,
        unite: i.unite,
        regle: i.regle,
        rayon,
        placard: e?.placard ?? false,
        facultatif: i.facultatif,
      };
    }),
  );
}

const image = (fiche: Fiche) => `${URL_DU_SITE}/images/recettes/${fiche.slug}.png`;

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, fiche } = await trouver(await params);
  const t = await getTranslations({ locale, namespace: "Recette" });
  const originale = adresseAbsolue(hrefFiche(fiche), fiche.langue);
  const traduite = fiche.langue === locale;
  return {
    title: traduite ? fiche.titre : `${fiche.titre} (${t("nonTraduiteTitre")})`,
    description: traduite ? fiche.accroche : t("nonTraduiteTexte"),
    // Une seule version existe : c'est elle que les moteurs doivent retenir (CA14.4).
    alternates: alternatesOriginale(hrefFiche(fiche), fiche.langue),
    openGraph: {
      type: "article",
      title: fiche.titre,
      description: fiche.accroche,
      url: originale,
      siteName: NOM_DU_SITE,
      locale: fiche.langue,
      images: [{ url: image(fiche), width: 1200, height: 900, alt: fiche.titre }],
    },
  };
}

export default async function PageRecette({ params }: { params: Promise<Params> }) {
  const { locale, fiche } = await trouver(await params);
  setRequestLocale(locale);
  const t = await getTranslations("Recette");
  const region = regionParId(fiche.region);
  if (!region) notFound();
  const alerteAllergene = (await fichesEnAlerte()).has(`${fiche.region}/${fiche.slug}`);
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
        params: { region: region[fiche.langue].slug, slug: fiche.slug },
      }}
    />
  );

  // Fiche pas encore traduite : on le dit et on renvoie vers la version d'origine (CA14.4).
  if (fiche.langue !== locale) {
    return (
      <>
        {entete}
        <main className={styles.page}>
          <h1 className={styles.titre}>{fiche.titre}</h1>
          <p className={styles.accroche}>{t("nonTraduiteTexte")}</p>
          <p>
            <Link
              href={{
                pathname: "/recettes/[region]/[slug]",
                params: { region: region[fiche.langue].slug, slug: fiche.slug },
              }}
              locale={fiche.langue}
              hrefLang={fiche.langue}
            >
              {t("lireVersion")}
            </Link>
          </p>
        </main>
      </>
    );
  }

  const url = adresseAbsolue(hrefFiche(fiche), locale);
  const jsonLd = serialiserJsonLd(recetteJsonLd(fiche, url, [image(fiche)], NOM_DU_SITE));
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });

  return (
    <>
      {entete}
      <main className={styles.page}>
        <Reprendre />
        <script
          type="application/ld+json"
          // Exception justifiée (DECISIONS.md) : JSON sérialisé et échappé par serialiserJsonLd.
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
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
          <div className={styles.intro}>
            <p className={styles.surTitre}>
              <span>{fiche.origine.join(" · ")}</span>
              <span className={styles.statut} data-statut={fiche.statut}>
                {t(`statut.${fiche.statut}`)} · {t(`statutAide.${fiche.statut}`)}
              </span>
            </p>
            <h1 className={styles.titre}>{fiche.titre}</h1>
            {fiche.nom_origine && (
              <p className={styles.nomOrigine}>
                <span lang={fiche.nom_origine.langue}>{fiche.nom_origine.texte}</span>
                {fiche.nom_origine.transcription && (
                  <>
                    {" · "}
                    <span lang={`${fiche.nom_origine.langue}-Latn`}>
                      {fiche.nom_origine.transcription}
                    </span>
                  </>
                )}
              </p>
            )}
            <p className={styles.accroche}>{fiche.accroche}</p>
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
            <GarderFiche
              region={fiche.region}
              slug={fiche.slug}
              titre={fiche.titre}
              langue={fiche.langue}
              portions={fiche.portions}
              ingredients={ingredientsCourses(fiche)}
            />
          </div>

          {/* Pas encore de photo libre : une carte typographique à la place (CA1.1). */}
          <figure className={styles.carte}>
            <div className={styles.carteFond} aria-hidden="true">
              <span lang={fiche.nom_origine?.langue}>
                {fiche.nom_origine?.texte ?? fiche.titre}
              </span>
            </div>
            <figcaption>{t("photoAVenir")}</figcaption>
          </figure>

          <dl className={styles.reperes}>
            <div>
              <dt>{t("preparation")}</dt>
              <dd>{t("minutes", { n: fiche.preparation_min })}</dd>
            </div>
            <div>
              <dt>{t("cuisson")}</dt>
              <dd>{t("minutes", { n: fiche.cuisson_min })}</dd>
            </div>
            <div>
              <dt>{t("niveau")}</dt>
              <dd>{t(`niveaux.${fiche.niveau}`)}</dd>
            </div>
            <div>
              <dt>{t("prix")}</dt>
              <dd>
                <span aria-hidden="true">{"€".repeat(fiche.prix)}</span>
                <span className={styles.lecteur}>{t(`prixNiveaux.${fiche.prix}`)}</span>
              </dd>
            </div>
          </dl>
          {note ? (
            <p className={styles.avis}>
              <span className={styles.etoiles} aria-hidden="true">
                {"★".repeat(etoilesPleines(note.moyenne).pleines)}
                {etoilesPleines(note.moyenne).demie ? "½" : ""}
              </span>{" "}
              {t("noteMoyenne", {
                moyenne: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }).format(
                  note.moyenne,
                ),
                avis: note.avis,
              })}
            </p>
          ) : (
            <p className={styles.avis}>{t("avis")}</p>
          )}

          {/* Mode cuisine (F3, planche J2 A1) : une page à part, qui garde la fiche légère.
              Pas de préchargement : son JS (étoiles et anti-robot compris) compterait dans le
              budget de la fiche. */}
          <p className={styles.cuisiner}>
            <Link
              prefetch={false}
              href={{
                pathname: "/cuisiner/[region]/[slug]",
                params: { region: region[locale].slug, slug: fiche.slug },
              }}
              className={styles.cuisinerBouton}
            >
              {t("cuisinerPasAPas")}
              <span aria-hidden="true">→</span>
            </Link>
            <span className={styles.cuisinerAide}>
              {t("cuisinerAide", { n: fiche.temps.reduce((n, tps) => n + tps.etapes.length, 0) })}
            </span>
          </p>

          <CorpsRecette
            lexique={liensLexique(fiche)}
            fiche={{
              langue: fiche.langue,
              portions: fiche.portions,
              ingredients: fiche.ingredients,
              temps: fiche.temps,
              conseils: fiche.conseils,
            }}
          />

          <div className={styles.plis}>
            {fiche.conservation.length > 0 && (
              <details className={styles.pli}>
                <summary>{t("conservation")}</summary>
                <ul>
                  {fiche.conservation.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </details>
            )}
            {fiche.si_ca_rate.length > 0 && (
              <details className={styles.pli}>
                <summary>{t("siCaRate")}</summary>
                <dl>
                  {fiche.si_ca_rate.map((c) => (
                    <div key={c.probleme}>
                      <dt>{c.probleme}</dt>
                      <dd>{c.solution}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
            {fiche.remplacer.length > 0 && (
              <details className={styles.pli}>
                <summary>{t("remplacer")}</summary>
                <dl>
                  {fiche.remplacer.map((r) => (
                    <div key={r.de}>
                      <dt>
                        {r.de} → {r.vers}
                      </dt>
                      <dd>
                        {r.effet}
                        {r.ratio && ` (${t("proportion", { ratio: r.ratio })})`}
                      </dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
            {(fiche.variantes.length > 0 || fiche.histoire.length > 0) && (
              <details className={styles.pli}>
                <summary>{t("variantesHistoire")}</summary>
                {fiche.histoire.map((p) => (
                  <p key={p}>{p}</p>
                ))}
                <dl>
                  {fiche.variantes.map((v) => (
                    <div key={v.nom}>
                      <dt>{v.nom}</dt>
                      <dd>{v.texte}</dd>
                    </div>
                  ))}
                </dl>
              </details>
            )}
            <details className={styles.pli}>
              <summary>{t("sources")}</summary>
              <ul>
                {fiche.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} rel="noopener noreferrer external">
                      {s.titre}
                    </a>
                    <span className={styles.meta}>
                      {s.auteur} · {t("niveauSource", { niveau: s.niveau })} ·{" "}
                      {t("consulteLe", { date: date.format(new Date(s.consulte_le)) })}
                    </span>
                  </li>
                ))}
              </ul>
              <p className={styles.meta}>{t("niveauxSources")}</p>
            </details>
          </div>

          <div className={styles.contribuer}>
            <div className={styles.deuxActions}>
              <a
                className={styles.signaler}
                href={getPathname({
                  locale,
                  href: {
                    pathname: "/modifier/[region]/[slug]",
                    params: { region: region[locale].slug, slug: fiche.slug },
                  },
                })}
              >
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
                  <path d="M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4" />
                </svg>
                {t("modifier")}
              </a>
              <a
                className={styles.signaler}
                href={getPathname({
                  locale,
                  href: {
                    pathname: "/signaler/[region]/[slug]",
                    params: { region: region[locale].slug, slug: fiche.slug },
                  },
                })}
              >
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
                  <path d="M5 21V4M5 4h11l-2 4 2 4H5" />
                </svg>
                {t("signaler")}
              </a>
            </div>
            <p className={styles.meta}>
              {t("signalerAide")}{" "}
              <a
                href={getPathname({
                  locale,
                  href: {
                    pathname: "/historique/[region]/[slug]",
                    params: { region: region[locale].slug, slug: fiche.slug },
                  },
                })}
              >
                {t("historique")}
              </a>
            </p>
          </div>

          <ActionsFiche titre={fiche.titre} />
        </article>
      </main>
      <PiedDePage />
    </>
  );
}
