import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing } from "@/i18n/routing";
import { estIngredient } from "@/lib/contenu/lexique";
import { leLexique } from "@/lib/data/lexique";
import styles from "../../modifier/[region]/[slug]/editeur.module.css";
import r from "../a-faire.module.css";
import { BacASable } from "./BacASable";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/relecture/essai">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "BacASable" });
  return { title: t("titre"), robots: { index: false, follow: false } };
}

/** Bac à sable : ouvert à qui a l'adresse, car rien n'y est vrai et rien n'en sort. */
export default async function PageEssai({ params }: PageProps<"/[locale]/relecture/essai">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  // Rendue à chaque visite : ses scripts portent le nonce de la réponse (src/proxy.ts).
  await connection();
  const t = await getTranslations("BacASable");
  const lexique = leLexique("fr")
    .entrees.filter((e) => estIngredient(e.categorie))
    .map((e) => ({ slug: e.slug, nom: e.nom }));
  return (
    <>
      <EnTetePage
        actif="carnet"
        tache
        retour="/relecture"
        libelleRetour={t("quitter")}
        titre={
          <>
            {t("titre")}
            <span id="a-faire-nombre" />
          </>
        }
        colonne="file"
      />
      <main className={`${styles.page} ${r.large}`}>
        <TextesDePage
          espaces={[
            "BacASable",
            "Relecture",
            "Decider",
            "Modifier",
            "Participation",
            "Gestion",
            "Motifs",
          ]}
        >
          <BacASable langue={locale} lexique={lexique} />
        </TextesDePage>
      </main>
    </>
  );
}
