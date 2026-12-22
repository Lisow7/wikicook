import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing, type Locale } from "@/i18n/routing";
import { regionParId } from "@/lib/contenu/regions";
import { ciblesDe, type Cible } from "@/lib/contribuer/cibles";
import { cleSiteTurnstile } from "@/lib/contribuer/turnstile";
import { ficheParAdresse, toutesLesFiches } from "@/lib/data/recettes";
import { COMMENT_SAIT, TYPES_ERREUR, TYPES_ILLICITE } from "@/lib/domain/signalement";
import { EnTeteSignaler } from "../../EnTeteSignaler";
import { Signaler } from "../../Signaler";
import styles from "../../signaler.module.css";

/** Signaler sur une fiche (planche J5 A2-A4) : « Où » liste les parties de la fiche. */
export const dynamicParams = false;

type Params = { locale: string; region: string; slug: string };

// Toutes les langues, comme le mode cuisine (piège Next.js 16.5 : une liste vide bloque tout).
export async function generateStaticParams({ params }: { params: { locale: string } }) {
  const langue = params.locale as Locale;
  return (await toutesLesFiches()).flatMap((f) => {
    const region = regionParId(f.region);
    return region ? [{ region: region[langue].slug, slug: f.slug }] : [];
  });
}

async function trouver(params: Params) {
  if (!hasLocale(routing.locales, params.locale)) notFound();
  const fiche = await ficheParAdresse(params.locale, params.region, params.slug);
  if (!fiche || fiche.langue !== params.locale) notFound();
  return { locale: params.locale, fiche };
}

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { locale, fiche } = await trouver(await params);
  const t = await getTranslations({ locale, namespace: "Signaler" });
  return {
    title: t("titrePageFiche", { titre: fiche.titre }),
    description: t("description"),
    robots: { index: false, follow: true },
  };
}

export default async function PageSignalerFiche({ params }: { params: Promise<Params> }) {
  const { locale, fiche } = await trouver(await params);
  setRequestLocale(locale);
  const region = regionParId(fiche.region);
  if (!region) notFound();
  const t = await getTranslations("Signaler");
  const adresse = getPathname({
    locale,
    href: {
      pathname: "/recettes/[region]/[slug]",
      params: { region: region[locale].slug, slug: fiche.slug },
    },
  });
  const libelle = (c: Cible): string => {
    if (c.genre === "ingredient") return t("cibles.ingredient", { nom: c.nom });
    if (c.genre === "etape") return t("cibles.etape", { numero: c.numero, debut: c.debut });
    return t(`cibles.${c.genre}`);
  };
  return (
    <>
      <EnTeteSignaler titre={t("titre")} fermer={t("fermer")} adresse={adresse} />
      <main className={styles.page}>
        <TextesDePage espaces={["Signaler"]}>
          <Signaler
            langue={locale}
            cleSite={cleSiteTurnstile()}
            fiche={{ id: `${fiche.region}/${fiche.slug}`, titre: fiche.titre, adresse }}
            cibles={ciblesDe(fiche).map((c) => ({
              valeur: c.valeur,
              libelle: libelle(c),
              cite: c.cite,
            }))}
            typesErreur={TYPES_ERREUR}
            typesIllicite={TYPES_ILLICITE}
            comments={COMMENT_SAIT}
          />
        </TextesDePage>
      </main>
    </>
  );
}
