import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing } from "@/i18n/routing";
import { regionParId } from "@/lib/contenu/regions";
import { cleSiteTurnstile } from "@/lib/contribuer/turnstile";
import { toutesLesFiches } from "@/lib/data/recettes";
import { COMMENT_SAIT, TYPES_ERREUR, TYPES_ILLICITE } from "@/lib/domain/signalement";
import { EnTeteSignaler } from "./EnTeteSignaler";
import { Signaler } from "./Signaler";
import styles from "./signaler.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/signaler">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Signaler" });
  return {
    title: t("titrePage"),
    description: t("description"),
    robots: { index: false, follow: true },
  };
}

/**
 * Signaler sans venir d'une fiche (« À propos », « Ma participation ») : une erreur de recette demande
 * d'abord laquelle, puis continue sur le formulaire de cette fiche.
 */
export default async function PageSignaler({ params }: PageProps<"/[locale]/signaler">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Signaler");
  const recettes = (await toutesLesFiches(locale))
    .map((f) => ({
      id: `${f.region}/${f.slug}`,
      titre: f.titre,
      adresse: getPathname({
        locale,
        href: {
          pathname: "/signaler/[region]/[slug]",
          params: { region: regionParId(f.region)?.[locale].slug ?? f.region, slug: f.slug },
          query: { genre: "error" },
        },
      }),
    }))
    .sort((a, b) => a.titre.localeCompare(b.titre, locale));
  return (
    <>
      <EnTeteSignaler
        titre={t("titre")}
        fermer={t("fermer")}
        adresse={getPathname({ locale, href: "/" })}
      />
      <main className={styles.page}>
        <TextesDePage espaces={["Signaler"]}>
          <Signaler
            langue={locale}
            cleSite={cleSiteTurnstile()}
            fiche={null}
            recettes={recettes}
            cibles={[]}
            typesErreur={TYPES_ERREUR}
            typesIllicite={TYPES_ILLICITE}
            comments={COMMENT_SAIT}
          />
        </TextesDePage>
      </main>
    </>
  );
}
