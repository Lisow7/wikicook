import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing } from "@/i18n/routing";
import { AFaire } from "./AFaire";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/relecture">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Relecture" });
  return { title: t("titrePage"), robots: { index: false, follow: false } };
}

/** Boîte « À faire » : la page est la même pour tous, la file est lue par l'API. */
export default async function PageRelecture({ params }: PageProps<"/[locale]/relecture">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // Rendue à chaque visite : ses scripts portent le nonce de la réponse (src/proxy.ts).
  await connection();
  const t = await getTranslations("Relecture");
  return (
    <>
      <EnTetePage
        actif="carnet"
        tache
        retour="/participation"
        libelleRetour={t("retour")}
        titre={
          <>
            {t("titre")}
            <span id="a-faire-nombre" />
          </>
        }
        colonne="file"
        droite={<span id="a-faire-gestion" />}
      />
      <main className={`${styles.page} ${r.large}`}>
        <TextesDePage
          espaces={["Relecture", "Decider", "Modifier", "Participation", "Gestion", "Motifs"]}
        >
          <AFaire langue={locale} />
        </TextesDePage>
      </main>
    </>
  );
}
