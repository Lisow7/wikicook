import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { CATEGORIES, estIngredient, type Categorie, type Entree } from "@/lib/contenu/lexique";
import { autresLangues } from "@/lib/contenu/lireLexique";
import { regionParId } from "@/lib/contenu/regions";
import { alternatesOriginale, alternatesTraduites } from "@/lib/referencement/adresses";
import { entreeParSlug, entreesDe, estCategorie, fichesAvec, leLexique } from "@/lib/data/lexique";
import styles from "../lexique.module.css";

// Pages entièrement statiques : une adresse inconnue donne la page 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return [...CATEGORIES, ...leLexique().entrees.map((e) => e.slug)].map((slug) => ({ slug }));
}

type Params = { locale: string; slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations({ locale, namespace: "Lexique" });
  const href = { pathname: "/lexique/[slug]" as const, params: { slug } };
  if (estCategorie(slug)) {
    return {
      title: t(`categories.${slug}`),
      alternates: hasLocale(routing.locales, locale)
        ? alternatesTraduites(href, locale)
        : undefined,
    };
  }
  const e = entreeParSlug(slug);
  if (!e) return {};
  // Le mot est écrit dans une seule langue : son adresse de référence est celle de cette langue.
  return {
    title: e.nom,
    description: e.definition,
    alternates: alternatesOriginale(href, e.langue),
  };
}

export default async function PageMot({ params }: { params: Promise<Params> }) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  if (estCategorie(slug)) return <PageCategorie categorie={slug} locale={locale} />;
  const e = entreeParSlug(slug);
  if (!e) notFound();
  return <PageEntree e={e} locale={locale} />;
}

/** Initiale d'un nom pour le classement A à Z (« Œ » → « O », « É » → « E »). */
function initiale(nom: string): string {
  return nom
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/^Œ/i, "O")
    .charAt(0)
    .toUpperCase();
}

async function PageCategorie({ categorie, locale }: { categorie: Categorie; locale: Locale }) {
  const t = await getTranslations("Lexique");
  const entrees = entreesDe(categorie);
  const parLettre = new Map<string, Entree[]>();
  for (const e of entrees) {
    const l = initiale(e.nom);
    parLettre.set(l, [...(parLettre.get(l) ?? []), e]);
  }
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

  return (
    <>
      <EnTete actif="lexique" retour={{ href: "/lexique", nom: t("titre") }} />
      <main className={styles.page}>
        <nav aria-label={t("filAriane")} className={styles.filAriane}>
          <ol className={styles.ariane}>
            <li>
              <Link href="/lexique">{t("titre")}</Link>
            </li>
            <li aria-current="page">
              {String(CATEGORIES.indexOf(categorie) + 1).padStart(2, "0")}
            </li>
          </ol>
        </nav>
        <h1 className={styles.titre}>{t(`categories.${categorie}`)}</h1>
        {entrees.length === 0 ? (
          <p className={styles.accroche}>{t("categorieVide")}</p>
        ) : (
          <>
            <nav aria-label={t("lettres")}>
              <ul className={styles.lettres}>
                {alphabet.map((l) => (
                  <li key={l}>
                    {parLettre.has(l) ? (
                      <a href={`#lettre-${l}`}>{l}</a>
                    ) : (
                      <span aria-hidden="true">{l}</span>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
            {[...parLettre.entries()].map(([l, liste]) => (
              <section key={l} aria-labelledby={`lettre-${l}`}>
                <h2 id={`lettre-${l}`} className={styles.lettre}>
                  {l}
                </h2>
                <ul className={styles.entrees}>
                  {liste.map((e) => (
                    <li key={e.slug}>
                      <Link href={{ pathname: "/lexique/[slug]", params: { slug: e.slug } }}>
                        <strong>{e.nom}</strong>{" "}
                        {e.autres_noms.length > 0 && (
                          <small>
                            {e.autres_noms
                              .slice(0, 2)
                              .map((n) => n.texte)
                              .join(", ")}
                          </small>
                        )}
                        <span>{e.definition}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
        {locale !== "fr" && <p className={styles.meta}>{t("enFrancais")}</p>}
      </main>
    </>
  );
}

async function PageEntree({ e, locale }: { e: Entree; locale: Locale }) {
  const t = await getTranslations("Lexique");
  const { wikidata } = leLexique();
  const fiches = await fichesAvec(e.slug);
  const langues = autresLangues(e, wikidata);
  const nomsLangues = new Intl.DisplayNames([locale], { type: "language" });
  const allergenes = e.allergenes;
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const voir = e.voir_aussi.map(entreeParSlug).filter((v): v is Entree => Boolean(v));

  return (
    <>
      <EnTete
        actif="lexique"
        retour={{
          href: { pathname: "/lexique/[slug]", params: { slug: e.categorie } },
          nom: t(`categories.${e.categorie}`),
        }}
      />
      <main className={styles.page} lang={e.langue}>
        <nav aria-label={t("filAriane")} className={styles.filAriane}>
          <ol className={styles.ariane}>
            <li>
              <Link href="/lexique">{t("titre")}</Link>
            </li>
            <li>
              <Link href={{ pathname: "/lexique/[slug]", params: { slug: e.categorie } }}>
                {t(`categories.${e.categorie}`)}
              </Link>
            </li>
          </ol>
        </nav>
        <h1 className={styles.titre}>{e.nom}</h1>
        {e.autres_noms.length > 0 && (
          <p className={styles.aussi}>
            {t("aussi")}{" "}
            {e.autres_noms.map((n, i) => (
              <span key={n.texte}>
                {i > 0 && ", "}
                <b>{n.texte}</b>
                {n.precision && ` (${n.precision})`}
              </span>
            ))}
          </p>
        )}
        <p className={styles.definition}>{e.definition}</p>

        {/* « Le remplacer » en premier (CA5.1), avec dose et effet (CA6.1). */}
        {e.remplacer.length > 0 && (
          <section id="remplacer" className={styles.remplacer} aria-labelledby="titre-remplacer">
            <h2 id="titre-remplacer">
              {t("remplacer")}
              {e.remplacer[0]?.pour && ` · ${t("pour", { dose: e.remplacer[0].pour })}`}
            </h2>
            <ul className={styles.options}>
              {e.remplacer.map((r) => (
                <li key={r.texte}>
                  <strong>{r.texte}</strong>
                  {r.pour && r.ratio && (
                    <span className={styles.dose}>
                      {r.pour} → {r.ratio}
                    </span>
                  )}
                  <p>{r.effet}</p>
                </li>
              ))}
            </ul>
          </section>
        )}

        <div className={styles.plis}>
          {estIngredient(e.categorie) && (
            <details className={styles.pli} open={Boolean(allergenes)}>
              <summary>
                {t("allergenes")}
                <small>
                  {allergenes?.contient.length
                    ? t("contient", {
                        liste: allergenes.contient.map((a) => t(`allergene.${a}`)).join(", "),
                      })
                    : allergenes?.peut_contenir.length
                      ? t("peutContenir", {
                          liste: allergenes.peut_contenir
                            .map((a) => t(`allergene.${a}`))
                            .join(", "),
                        })
                      : t("aucunAllergene")}
                </small>
              </summary>
              {allergenes ? (
                <p>
                  {allergenes.contient.length > 0 && (
                    <>
                      {t("contient", {
                        liste: allergenes.contient.map((a) => t(`allergene.${a}`)).join(", "),
                      })}{" "}
                    </>
                  )}
                  {allergenes.peut_contenir.length > 0 && (
                    <span className={styles.alerte}>
                      {t("peutContenir", {
                        liste: allergenes.peut_contenir.map((a) => t(`allergene.${a}`)).join(", "),
                      })}{" "}
                    </span>
                  )}
                  {allergenes.note}
                </p>
              ) : (
                <p>{t("aucunAllergeneTexte")}</p>
              )}
            </details>
          )}
          {(e.choisir || e.saison || e.conservation || e.bon_a_savoir) && (
            <details className={styles.pli}>
              <summary>
                {t("pratique")}
                {e.saison && <small>{e.saison}</small>}
              </summary>
              <dl>
                {e.choisir && (
                  <>
                    <dt>{t("choisir")}</dt>
                    <dd>{e.choisir}</dd>
                  </>
                )}
                {e.saison && (
                  <>
                    <dt>{t("saison")}</dt>
                    <dd>{e.saison}</dd>
                  </>
                )}
                {e.conservation && (
                  <>
                    <dt>{t("conserver")}</dt>
                    <dd>{e.conservation}</dd>
                  </>
                )}
                {e.bon_a_savoir && (
                  <>
                    <dt>{t("bonASavoir")}</dt>
                    <dd>{e.bon_a_savoir}</dd>
                  </>
                )}
              </dl>
            </details>
          )}
          {fiches.length > 0 && (
            <details className={styles.pli} open>
              <summary>
                {t("dansLesRecettes")}
                <small>{fiches.length}</small>
              </summary>
              <ul className={styles.liens}>
                {fiches.map((f) => {
                  const region = regionParId(f.region);
                  return (
                    <li key={f.slug}>
                      <Link
                        href={{
                          pathname: "/recettes/[region]/[slug]",
                          params: { region: region?.[locale].slug ?? f.region, slug: f.slug },
                        }}
                        // Lien d'une partie repliée : pas de préchargement (budget JavaScript).
                        prefetch={false}
                      >
                        {f.titre}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          )}
          {voir.length > 0 && (
            <details className={styles.pli}>
              <summary>
                {t("voirAussi")}
                <small>{voir.length}</small>
              </summary>
              <ul className={styles.liens}>
                {voir.map((v) => (
                  <li key={v.slug}>
                    <Link href={{ pathname: "/lexique/[slug]", params: { slug: v.slug } }}>
                      {v.nom}
                    </Link>
                  </li>
                ))}
              </ul>
            </details>
          )}
          {langues.length > 0 && (
            <details className={styles.pli}>
              <summary>
                {t("autresLangues")}
                <small>{langues.length}</small>
              </summary>
              <dl>
                {langues.map((l) => (
                  <div key={l.langue}>
                    <dt>{nomsLangues.of(l.langue)}</dt>
                    <dd lang={l.langue}>{l.nom}</dd>
                  </div>
                ))}
              </dl>
            </details>
          )}
          {e.sources.length > 0 && (
            <details className={styles.pli}>
              <summary>{t("sources")}</summary>
              <ul className={styles.liens}>
                {e.sources.map((s) => (
                  <li key={s.url}>
                    <a href={s.url} rel="noopener noreferrer external">
                      {s.titre}
                    </a>{" "}
                    · {s.auteur} · {date.format(new Date(s.consulte_le))}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </div>

        <p className={styles.meta}>
          {t(`statut.${e.statut}`)}
          {e.wikidata && (
            <>
              {" · "}
              {t("nomsWikidata", { date: date.format(new Date(wikidata.copie_du)) })}{" "}
              <a
                href={`https://www.wikidata.org/wiki/${e.wikidata}`}
                rel="noopener noreferrer external"
              >
                {e.wikidata}
              </a>
            </>
          )}
          {allergenes && ` · ${t("allergenesMain")}`}
          {e.sources.length === 0 && ` · ${t("sansSource")}`}
        </p>
        {locale !== e.langue && <p className={styles.meta}>{t("enFrancais")}</p>}
      </main>
      <PiedDePage />
    </>
  );
}
