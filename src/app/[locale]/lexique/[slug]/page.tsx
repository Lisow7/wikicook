import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { CATEGORIES } from "@/lib/contenu/lexique";
import { entreeParSlug, estCategorie, leLexique } from "@/lib/data/lexique";
import { alternatesOriginale, alternatesTraduites } from "@/lib/referencement/adresses";
import { PageCategorie } from "./PageCategorie";
import { PageMot } from "./PageMot";

// Pages entièrement statiques : une adresse inconnue donne la page 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  return [...CATEGORIES, ...leLexique("fr").entrees.map((e) => e.slug)].map((slug) => ({ slug }));
}

type Params = { locale: string; slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Lexique" });
  const href = { pathname: "/lexique/[slug]" as const, params: { slug } };
  if (estCategorie(slug)) {
    return {
      title: t(`categories.${slug}`),
      alternates: alternatesTraduites(href, locale),
    };
  }
  const e = entreeParSlug(slug, locale);
  if (!e) return {};
  // Écrit dans une seule langue, un mot a pour référence l'adresse de cette langue.
  return {
    title: e.nom,
    description: e.definition,
    alternates:
      entreeParSlug(slug, "en")?.langue === "en"
        ? alternatesTraduites(href, locale)
        : alternatesOriginale(href, e.langue),
  };
}

/** Une catégorie ou un mot : les deux partagent `/lexique/<adresse>`. */
export default async function PageAdresse({ params }: { params: Promise<Params> }) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  if (estCategorie(slug)) return <PageCategorie categorie={slug} locale={locale} />;
  const e = entreeParSlug(slug, locale);
  if (!e) notFound();
  return <PageMot e={e} locale={locale} />;
}
