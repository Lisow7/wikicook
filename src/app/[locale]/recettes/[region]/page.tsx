import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Ligne, Lignes, type Region as IdRegion } from "@/components";
import { EnTete } from "@/components/EnTete/EnTete";
import { PasPourTable } from "@/components/Etiquette/PasPourTable";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { estIngredient } from "@/lib/contenu/lexique";
import { REGIONS, regionParSlug } from "@/lib/contenu/regions";
import { bilanDe } from "@/lib/data/etiquettes";
import { leLexique } from "@/lib/data/lexique";
import { toutesLesFiches } from "@/lib/data/recettes";
import { pasPour } from "@/lib/domain/etiquettes";
import styles from "../../lexique/lexique.module.css";
import { alternatesTraduites } from "@/lib/referencement/adresses";

// Pages entièrement statiques : une adresse inconnue donne la page 404.
export const dynamicParams = false;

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
  return {
    title: r[locale].nom,
    alternates: alternatesTraduites(
      (l) => ({ pathname: "/recettes/[region]", params: { region: r[l].slug } }),
      locale,
    ),
  };
}

/** Page d'une région (CA5.5) : ses fiches, ses ingrédients et ses gestes. */
export default async function PageRegion({ params }: { params: Promise<Params> }) {
  const { locale, region: slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const region = regionParSlug(locale, slug);
  if (!region) notFound();
  const t = await getTranslations("Region");
  const tr = await getTranslations("Recette");

  const fiches = (await toutesLesFiches()).filter((f) => f.region === region.id);
  const mots = leLexique().entrees.filter((e) => e.regions.includes(region.id));
  const ingredients = mots.filter((e) => estIngredient(e.categorie));
  const gestes = mots.filter((e) => !estIngredient(e.categorie));

  return (
    <>
      <EnTete
        actif="regions"
        bande={`var(--region-${region.id})`}
        retour={{ href: "/", nom: tr("accueil") }}
      />
      <main className={styles.page}>
        <p className={styles.meta}>
          {t("numero", {
            n: REGIONS.findIndex((r) => r.id === region.id) + 1,
            total: REGIONS.length,
          })}
        </p>
        <h1 className={styles.titre}>{region[locale].nom}</h1>

        <h2 className={styles.lettre}>{t("recettes", { n: fiches.length })}</h2>
        {fiches.length ? (
          <Lignes table>
            {fiches.map((f) => (
              <Ligne
                key={f.slug}
                href={{
                  pathname: "/recettes/[region]/[slug]",
                  params: { region: slug, slug: f.slug },
                }}
                titre={f.titre}
                region={region.id as IdRegion}
                detail={[
                  f.origine.join(", "),
                  tr("minutes", { n: f.preparation_min + f.cuisson_min }),
                  tr(`statut.${f.statut}`),
                ].join(" · ")}
                pasPour={pasPour(bilanDe(f))}
                etiquettes={<PasPourTable bilan={bilanDe(f)} />}
              />
            ))}
          </Lignes>
        ) : (
          <p className={styles.accroche}>{t("aucune")}</p>
        )}

        {ingredients.length > 0 && (
          <>
            <h2 className={styles.lettre}>{t("ingredients")}</h2>
            <ul className={styles.liens}>
              {ingredients.map((e) => (
                <li key={e.slug}>
                  <Link href={{ pathname: "/lexique/[slug]", params: { slug: e.slug } }}>
                    {e.nom}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        {gestes.length > 0 && (
          <>
            <h2 className={styles.lettre}>{t("gestes")}</h2>
            <ul className={styles.liens}>
              {gestes.map((e) => (
                <li key={e.slug}>
                  <Link href={{ pathname: "/lexique/[slug]", params: { slug: e.slug } }}>
                    {e.nom}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </main>
      <PiedDePage />
    </>
  );
}
