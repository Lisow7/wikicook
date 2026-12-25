import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import { PasPourTable } from "@/components/Etiquette/PasPourTable";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Plat } from "@/components/Plat/Plat";
import { Casserole } from "@/components/Sauver/Casserole";
import { Gestes } from "@/components/Sauver/Gestes";
import sauver from "@/components/Sauver/Sauver.module.css";
import { Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { regionParId } from "@/lib/contenu/regions";
import { souciParAdresse, type Souci } from "@/lib/contenu/soucis";
import { bilanDe } from "@/lib/data/etiquettes";
import { conseilsDesFiches, lesSoucis, type ConseilDeFiche } from "@/lib/data/soucis";
import { pasPour } from "@/lib/domain/etiquettes";
import { alternatesTraduites, type HrefPage } from "@/lib/referencement/adresses";
import styles from "../sauver.module.css";

// Pages entièrement statiques : une adresse inconnue donne la page 404.
export const dynamicParams = false;

type Params = { locale: string; souci: string };

/** Recettes montrées tout de suite ; les autres se déplient. */
const PREMIERES = 5;

export function generateStaticParams({ params }: { params: { locale: string } }) {
  return lesSoucis().map((s) => ({ souci: s.adresse[params.locale as Locale] }));
}

const adresseDe =
  (souci: Souci): HrefPage =>
  (l) => ({ pathname: "/sauver/[souci]", params: { souci: souci.adresse[l] } });

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, souci: adresse } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const souci = souciParAdresse(lesSoucis(), locale, adresse);
  if (!souci) return {};
  return {
    title: souci.titre[locale],
    description: `${souci.maintenant[locale]} ${souci.sinon[locale]}`,
    alternates: alternatesTraduites(adresseDe(souci), locale),
  };
}

async function Recettes({ conseils, langue }: { conseils: ConseilDeFiche[]; langue: Locale }) {
  return conseils.map(({ fiche, probleme, solution }) => {
    const region = regionParId(fiche.region)?.[langue];
    if (!region) return null;
    const bilan = bilanDe(fiche);
    return (
      <li key={fiche.slug} data-pas-pour={pasPour(bilan)}>
        <Plat petit slug={fiche.slug} />
        <div>
          <h3>
            <Link
              prefetch={false}
              href={{
                pathname: "/recettes/[region]/[slug]",
                params: { region: region.slug, slug: fiche.slug },
              }}
            >
              {fiche.titre}
            </Link>
          </h3>
          <p lang={fiche.langue}>
            <span>{probleme}</span> {solution}
          </p>
          <PasPourTable bilan={bilan} />
        </div>
      </li>
    );
  });
}

/** Un souci : quoi faire maintenant, si ça ne suffit pas, la prochaine fois, puis dans nos recettes. */
export default async function PageSouci({ params }: { params: Promise<Params> }) {
  const { locale, souci: adresse } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const souci = souciParAdresse(lesSoucis(), locale, adresse);
  if (!souci) notFound();
  const t = await getTranslations("Sauver");
  const conseils = await conseilsDesFiches(souci, locale);
  const autres = conseils.slice(PREMIERES);
  return (
    <>
      <EnTete retour={{ href: "/sauver", nom: t("autre") }} />
      <main className={styles.page}>
        <Link prefetch={false} href="/sauver" className={styles.autre}>
          <span aria-hidden="true">←</span> {t("autre")}
        </Link>
        <div className={styles.colonnes}>
          <div>
            <div className={sauver.tete}>
              <h1>{souci.nom[locale]}</h1>
              <Casserole id={souci.id} premier />
            </div>
            <Gestes souci={souci} langue={locale} />
          </div>
          {conseils.length > 0 && (
            <section aria-labelledby="recettes">
              <h2 id="recettes">{t("recettes")}</h2>
              <ul className={styles.recettes} data-liste-table>
                <Recettes conseils={conseils.slice(0, PREMIERES)} langue={locale} />
              </ul>
              {autres.length > 0 && (
                <details className={styles.pli}>
                  <summary>{t("plus", { n: autres.length })}</summary>
                  <ul className={styles.recettes} data-liste-table>
                    <Recettes conseils={autres} langue={locale} />
                  </ul>
                </details>
              )}
            </section>
          )}
        </div>
        <details className={styles.pli}>
          <summary>{t("sources")}</summary>
          <ul className={styles.sources}>
            {souci.sources.map((s) => (
              <li key={s.url}>
                <a href={s.url} rel="noopener noreferrer">
                  {s.titre}
                </a>
              </li>
            ))}
          </ul>
        </details>
      </main>
      <PiedDePage
        memePage={{
          pathname: "/sauver/[souci]",
          params: { souci: souci.adresse[locale === "fr" ? "en" : "fr"] },
        }}
      />
    </>
  );
}
