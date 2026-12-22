import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing } from "@/i18n/routing";
import { cleSiteTurnstile } from "@/lib/contribuer/turnstile";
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

/** Signaler sans fiche précise (pied de page, lexique, recherche) : toute la page. */
export default async function PageSignaler({ params }: PageProps<"/[locale]/signaler">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Signaler");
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
