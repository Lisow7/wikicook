import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing } from "@/i18n/routing";
import { Participation } from "./Participation";
import styles from "../signaler/signaler.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/participation">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Participation" });
  return {
    title: t("titre"),
    description: t("description"),
    robots: { index: false, follow: false },
  };
}

/** « Ma participation » (planche J5 B2) : signalements, contributions et recettes demandées. */
export default async function PageParticipation({ params }: PageProps<"/[locale]/participation">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Participation");
  return (
    <>
      <EnTetePage actif="carnet" retour="/carnet" libelleRetour={t("retour")} titre={t("titre")} />
      <main className={styles.page}>
        <TextesDePage espaces={["Participation", "Signaler", "Motifs"]}>
          <Participation langue={locale} />
        </TextesDePage>
      </main>
    </>
  );
}
