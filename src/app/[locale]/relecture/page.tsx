import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing } from "@/i18n/routing";
import { EspaceRelecture } from "./EspaceRelecture";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./relecture.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/relecture">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Relecture" });
  return { title: t("titrePage"), robots: { index: false, follow: false } };
}

/** Espace relecteur (planche J5 D) : la page est la même pour tous, la file est lue par l'API. */
export default async function PageRelecture({ params }: PageProps<"/[locale]/relecture">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Relecture");
  return (
    <>
      <EnTetePage
        actif="carnet"
        tache
        retour="/participation"
        libelleRetour={t("retour")}
        titre={t("titre")}
        colonne="file"
      />
      <main className={`${styles.page} ${r.large}`}>
        <TextesDePage espaces={["Relecture", "Modifier", "Participation", "Signaler"]}>
          <EspaceRelecture langue={locale} />
        </TextesDePage>
      </main>
    </>
  );
}
