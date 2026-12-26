import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EnTete } from "@/components/EnTete/EnTete";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { ecrireDuree } from "@/i18n/duree";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { lesSurprises } from "@/lib/data/surprise";
import { pasPour } from "@/lib/domain/etiquettes";
import { alternatesTraduites } from "@/lib/referencement/adresses";
import { Surprise } from "./Surprise";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/surprends-moi">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Surprise" });
  return {
    title: (await getTranslations({ locale, namespace: "Moteurs" }))("surprise"),
    description: t("description"),
    alternates: alternatesTraduites("/surprends-moi", locale),
  };
}

/**
 * « Surprends-moi » (planche « Surprendre, sauver, prévoir ») : une cloche à soulever, un plat
 * dessous. Le tirage se fait sur l'appareil : l'envie et « ma table » n'en sortent pas.
 */
export default async function PageSurprise({ params }: PageProps<"/[locale]/surprends-moi">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Surprise");
  const duree = await ecrireDuree();

  return (
    <>
      <EnTete />
      <main>
        <TextesDePage espaces={["Surprise"]}>
          <Surprise
            maTable={getPathname({ locale, href: "/ma-table" })}
            plats={(await lesSurprises(locale)).map((p) => ({
              slug: p.slug,
              titre: p.titre,
              langue: p.langue === locale ? undefined : p.langue,
              region: p.region.id,
              texte: `${p.pays}. ${t(`raison.${p.raison.cle}`, {
                minutes: duree(p.raison.minutes),
                preparation: duree(p.raison.preparation),
                cuisson: duree(p.raison.cuisson),
                attente: duree(p.raison.attente),
              })}`,
              href: getPathname({
                locale,
                href: {
                  pathname: "/recettes/[region]/[slug]",
                  params: { region: p.region[locale].slug, slug: p.slug },
                },
              }),
              envies: p.envies,
              pasPour: pasPour(p.bilan),
            }))}
          />
        </TextesDePage>
      </main>
      <PiedDePage memePage="/surprends-moi" />
    </>
  );
}
