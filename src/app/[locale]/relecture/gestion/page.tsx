import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing } from "@/i18n/routing";
import styles from "../../modifier/[region]/[slug]/editeur.module.css";
import r from "../a-faire.module.css";
import { Gestion } from "./Gestion";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/relecture/gestion">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Gestion" });
  return { title: t("titre"), robots: { index: false, follow: false } };
}

/** « Gestion » : la page est la même pour tous ; l'API ne répond qu'à l'administrateur. */
export default async function PageGestion({ params }: PageProps<"/[locale]/relecture/gestion">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // Rendue à chaque visite : ses scripts portent le nonce de la réponse (src/proxy.ts).
  await connection();
  const t = await getTranslations("Gestion");
  return (
    <>
      <EnTetePage
        actif="carnet"
        tache
        retour="/relecture"
        libelleRetour={t("retour")}
        titre={t("titre")}
        colonne="file"
      />
      <main className={`${styles.page} ${r.large}`}>
        <TextesDePage espaces={["Gestion", "Motifs", "Decider"]}>
          <Gestion langue={locale} />
        </TextesDePage>
      </main>
    </>
  );
}
