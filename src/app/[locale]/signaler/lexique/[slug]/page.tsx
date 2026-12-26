import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing } from "@/i18n/routing";
import { cleSiteTurnstile } from "@/lib/contribuer/turnstile";
import { entreeParSlug } from "@/lib/data/lexique";
import { TYPES_MOT } from "@/lib/domain/signalement";
import { EnTeteSignaler } from "../../EnTeteSignaler";
import { Signaler } from "../../Signaler";
import styles from "../../signaler.module.css";

type Props = PageProps<"/[locale]/signaler/lexique/[slug]">;

async function trouver(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const mot = entreeParSlug(slug, locale);
  if (!mot) notFound();
  return { locale, mot };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, mot } = await trouver(params);
  const t = await getTranslations({ locale, namespace: "Signaler" });
  return {
    title: t("titrePageMot", { nom: mot.nom }),
    robots: { index: false, follow: true },
  };
}

/**
 * Signaler une erreur sur un mot du lexique. Rendue à la demande : la construire d'avance pour
 * chaque mot allongerait la mise en ligne pour une page rarement ouverte.
 */
export default async function PageSignalerMot({ params }: Props) {
  const { locale, mot } = await trouver(params);
  setRequestLocale(locale);
  const t = await getTranslations("Signaler");
  const adresse = getPathname({
    locale,
    href: { pathname: "/lexique/[slug]", params: { slug: mot.slug } },
  });
  return (
    <>
      <EnTeteSignaler titre={t("titre")} fermer={t("fermer")} adresse={adresse} />
      <main className={styles.page}>
        <TextesDePage espaces={["Signaler"]}>
          <Signaler
            langue={locale}
            cleSite={cleSiteTurnstile()}
            fiche={null}
            mot={{ slug: mot.slug, nom: mot.nom, adresse }}
            cibles={[]}
            typesErreur={TYPES_MOT}
            typesIllicite={[]}
            comments={[]}
          />
        </TextesDePage>
      </main>
    </>
  );
}
