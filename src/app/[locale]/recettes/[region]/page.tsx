import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Plat } from "@/components/Plat/Plat";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { DonneesStructurees } from "@/components/DonneesStructurees/DonneesStructurees";
import { EnTete } from "@/components/EnTete/EnTete";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { EtiquettesBilan } from "@/components/Etiquette/EtiquettesBilan";
import { Picto } from "@/components/Etiquette/pictos";
import { LimiteTable } from "@/components/Etiquette/TableEvite";
import { ecrireDureeRecette } from "@/i18n/duree";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { estIngredient, type Entree } from "@/lib/contenu/lexique";
import { REGIONS, regionParSlug } from "@/lib/contenu/regions";
import { dureesDe } from "@/lib/domain/choix";
import { bilanDe } from "@/lib/data/etiquettes";
import { leLexique } from "@/lib/data/lexique";
import { toutesLesFiches } from "@/lib/data/recettes";
import { pasPour } from "@/lib/domain/etiquettes";
import { adresseAbsolue, alternatesTraduites } from "@/lib/referencement/adresses";
import { ariane } from "@/lib/referencement/ariane";
import { listeJsonLd } from "@/lib/referencement/liste";
import styles from "./page.module.css";

// Pages entièrement statiques : une adresse inconnue donne la page 404.
export const dynamicParams = false;

/** Ingrédients montrés d'office ; les autres sont derrière « + 5 ». */
const REPLI = 9;

type Params = { locale: string; region: string };

export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const langue = params.locale as Locale;
  return REGIONS.map((r) => ({ region: r[langue].slug }));
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, region } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const r = regionParSlug(locale, region);
  if (!r) return {};
  const t = await getTranslations({ locale, namespace: "Moteurs" });
  const titre = t(`region.${r.id}`);
  const plats = (await toutesLesFiches(locale)).filter((f) => f.region === r.id);
  return {
    title: titre,
    description: plats.length
      ? t("regionDescription", {
          titre,
          n: plats.length,
          exemples: plats
            .slice(0, 4)
            .map((f) => f.titre)
            .join(", "),
        })
      : t("regionVide", { titre }),
    alternates: alternatesTraduites(
      (l) => ({ pathname: "/recettes/[region]", params: { region: r[l].slug } }),
      locale,
    ),
  };
}

/** Page d'une région (CA5.5, planche F16, C3) : ses fiches, ses ingrédients et ses gestes. */
export default async function PageRegion({ params }: { params: Promise<Params> }) {
  const { locale, region: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const region = regionParSlug(locale, slug);
  if (!region) notFound();
  const t = await getTranslations("Region");
  const tr = await getTranslations("Recette");
  const duree = await ecrireDureeRecette();

  const fiches = (await toutesLesFiches(locale)).filter((f) => f.region === region.id);
  const adresse = adresseAbsolue(
    { pathname: "/recettes/[region]", params: { region: slug } },
    locale,
  );
  // Une fiche pas encore traduite n'a que son adresse d'origine : elle n'est pas dans cette liste.
  const adresses = fiches.filter((f) => f.langue === locale).map((f) => `${adresse}/${f.slug}`);
  const mots = leLexique(locale).entrees.filter((e) => e.regions.includes(region.id));
  const ingredients = mots.filter((e) => estIngredient(e.categorie));
  const gestes = mots.filter((e) => !estIngredient(e.categorie));
  // « + 5 » plutôt que « + 1 » : on ne replie que si cela raccourcit vraiment la page.
  const visibles = ingredients.length > REPLI + 2 ? REPLI : ingredients.length;

  return (
    <>
      <DonneesStructurees
        donnees={ariane([
          [tr("accueil"), adresseAbsolue("/", locale)],
          [region[locale].nom, adresse],
        ])}
      />
      {adresses.length > 0 && (
        <DonneesStructurees donnees={listeJsonLd(region[locale].nom, adresse, adresses)} />
      )}
      <EnTete
        actif="regions"
        bande={`var(--region-${region.id})`}
        retour={{ href: "/", nom: tr("accueil") }}
      />
      <main>
        <div className={styles.nappe} data-nappe={region.id}>
          <h1>{region[locale].nom}</h1>
        </div>
        <div className={styles.colonnes}>
          {fiches.length ? (
            <ul className={styles.recettes} data-liste-table>
              <LimiteTable bilans={fiches.map(bilanDe)} />
              {fiches.map((f) => {
                const bilan = bilanDe(f);
                return (
                  <li key={f.slug} className={styles.recette} data-pas-pour={pasPour(bilan)}>
                    <h2>
                      <Link
                        prefetch={false}
                        href={{
                          pathname: "/recettes/[region]/[slug]",
                          params: { region: slug, slug: f.slug },
                        }}
                      >
                        {f.titre}
                      </Link>
                    </h2>
                    <p>{f.accroche}</p>
                    <Plat petit slug={f.slug} />
                    <ul className={etiquette.liste}>
                      <li>
                        <Etiquette genre="pratique" picto={<Picto nom="horloge" />}>
                          {duree(dureesDe(f))}
                        </Etiquette>
                      </li>
                      <EtiquettesBilan bilan={bilan} />
                    </ul>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className={styles.vide}>{t("aucune")}</p>
          )}
          <div>
            {ingredients.length > 0 && (
              <section aria-labelledby="titre-ingredients" className={styles.mots}>
                <h2 id="titre-ingredients">{t("ingredients")}</h2>
                <Mots entrees={ingredients.slice(0, visibles)}>
                  {visibles < ingredients.length && (
                    <li className={styles.suite}>
                      <details>
                        <summary className={etiquette.bouton}>
                          <Etiquette genre="pratique">
                            + {ingredients.length - visibles}
                            <span className={etiquette.lecteur}>
                              {" "}
                              {t("suite", { n: ingredients.length - visibles })}
                            </span>
                          </Etiquette>
                        </summary>
                        <Mots entrees={ingredients.slice(visibles)} />
                      </details>
                    </li>
                  )}
                </Mots>
              </section>
            )}
            {gestes.length > 0 && (
              <section aria-labelledby="titre-gestes" className={styles.mots}>
                <h2 id="titre-gestes">{t("gestes")}</h2>
                <Mots entrees={gestes} />
              </section>
            )}
          </div>
        </div>
      </main>
      <PiedDePage
        memePage={{
          pathname: "/recettes/[region]",
          params: { region: region[locale === "fr" ? "en" : "fr"].slug },
        }}
      />
    </>
  );
}

/** Des mots du lexique, en étiquettes ; `children` = la suite repliée, sur la même ligne. */
function Mots({ entrees, children }: { entrees: Entree[]; children?: ReactNode }) {
  return (
    <ul className={etiquette.liste}>
      {entrees.map((e) => (
        <li key={e.slug}>
          <Link
            prefetch={false}
            className={etiquette.bouton}
            href={{ pathname: "/lexique/[slug]", params: { slug: e.slug } }}
          >
            <Etiquette genre="pratique">{e.nom}</Etiquette>
          </Link>
        </li>
      ))}
      {children}
    </ul>
  );
}
