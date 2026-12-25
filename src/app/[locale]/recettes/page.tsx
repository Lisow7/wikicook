import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Appel } from "@/components/Demander/Appel";
import { EnTete } from "@/components/EnTete/EnTete";
import { PasPourTable } from "@/components/Etiquette/PasPourTable";
import { TableEvite } from "@/components/Etiquette/TableEvite";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Plat } from "@/components/Plat/Plat";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { regionParId } from "@/lib/contenu/regions";
import { ardoiseOuverte } from "@/lib/data/ardoise";
import { bilanDe } from "@/lib/data/etiquettes";
import { toutesLesFiches } from "@/lib/data/recettes";
import { ATTENTE_MAX, dureesDe } from "@/lib/domain/choix";
import { pasPour } from "@/lib/domain/etiquettes";
import { paysDe } from "@/lib/domain/pays";
import { adresseAbsolue, alternatesTraduites } from "@/lib/referencement/adresses";
import { listeJsonLd } from "@/lib/referencement/liste";
import { serialiserJsonLd } from "@/lib/referencement/recette";
import { Carte, type LigneDeCarte } from "./Carte";
import styles from "./page.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/recettes">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Toutes" });
  return {
    title: t("titre"),
    description: t("description"),
    alternates: alternatesTraduites("/recettes", locale),
  };
}

const lien = (region: string, slug: string) =>
  ({ pathname: "/recettes/[region]/[slug]", params: { region, slug } }) as const;

/** Toutes les recettes, comme la carte d'un restaurant : une ligne par plat, rangées par type. */
export default async function PageRecettes({ params }: PageProps<"/[locale]/recettes">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Toutes");
  const te = await getTranslations("Etiquettes");
  const duree = (minutes: number) =>
    minutes < 60
      ? t("minutes", { n: minutes })
      : t("heures", { h: Math.floor(minutes / 60), m: minutes % 60 });

  const fiches = await toutesLesFiches(locale);
  const plats = fiches
    .flatMap((f): LigneDeCarte[] => {
      const region = regionParId(f.region)?.[locale];
      if (!region) return [];
      const bilan = bilanDe(f);
      const { minutes, attente } = dureesDe(f);
      const longue = attente > ATTENTE_MAX ? attente : 0;
      const pays = paysDe(f.origine, f.langue);
      return [
        {
          id: `${f.region}/${f.slug}`,
          titre: f.titre,
          type: f.type,
          minutes,
          attente: longue,
          niveau: f.niveau,
          regime: bilan.regime,
          pays,
          pasPour: pasPour(bilan),
          ligne: (
            <Link prefetch={false} href={lien(region.slug, f.slug)} className={styles.plat}>
              <Plat petit slug={f.slug} />
              <span>
                <span className={styles.nom}>
                  <b lang={f.langue === locale ? undefined : f.langue}>{f.titre}</b>
                  <span>
                    {duree(minutes)}
                    {longue > 0 && ` ${t("repos")}`}
                  </span>
                </span>
                <small>{pays.join(", ") || f.origine[0]}</small>
                <PasPourTable discret bilan={bilan} />
              </span>
            </Link>
          ),
        },
      ];
    })
    .sort((a, b) => a.titre.localeCompare(b.titre, locale));

  // Une fiche pas encore traduite n'a que son adresse d'origine : elle n'est pas dans cette liste.
  const traduites = fiches.flatMap((f) => {
    const region = regionParId(f.region);
    return region && f.langue === locale
      ? [adresseAbsolue(lien(region[locale].slug, f.slug), locale)]
      : [];
  });
  const jsonLd = serialiserJsonLd(
    listeJsonLd(t("titre"), adresseAbsolue("/recettes", locale), traduites),
  );

  return (
    <>
      <EnTete actif="recettes" />
      <main className={styles.page}>
        <script
          type="application/ld+json"
          // Exception justifiée (DECISIONS.md) : JSON sérialisé et échappé par serialiserJsonLd.
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: jsonLd }}
        />
        <h1>{t("titre")}</h1>
        <TextesDePage espaces={["Toutes"]}>
          <Carte plats={plats} horsTable={te("pasPour")} table={<TableEvite />} />
        </TextesDePage>
        {(await ardoiseOuverte()) && <Appel />}
      </main>
      <PiedDePage memePage="/recettes" />
    </>
  );
}
