import type { ComponentProps } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import { Picto } from "@/components/Etiquette/pictos";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { TextesDePage } from "@/i18n/TextesDePage";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { alternatesTraduites } from "@/lib/referencement/adresses";
import { TailleDuTexte } from "./TailleDuTexte";
import styles from "./aide.module.css";

/** Tout ce que le site sait faire, dans l'ordre où l'on en a besoin. */
const ENVIES = [
  ["trouver", "/recettes"],
  ["placard", "/avec-ce-que-j-ai"],
  ["hasard", "/surprends-moi"],
  ["semaine", "/ma-semaine"],
  ["rattraper", "/sauver"],
  ["eviter", "/ma-table"],
  ["garder", "/carnet"],
  ["mot", "/lexique"],
  ["corriger", "/signaler"],
] as const satisfies readonly (readonly [string, ComponentProps<typeof Link>["href"]])[];

export async function generateMetadata({ params }: PageProps<"/[locale]/aide">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Aide" });
  return {
    title: t("titre"),
    description: t("description"),
    alternates: alternatesTraduites("/aide", locale),
  };
}

/** Aide (planche accessibilité du 26 décembre 2026) : partir de ce que l'on veut faire. */
export default async function PageAide({ params }: PageProps<"/[locale]/aide">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Aide");
  const te = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  const tr = await getTranslations("Recette");
  return (
    <>
      <EnTete actif="aide" />
      <main className={styles.page}>
        <h1>{t("titre")}</h1>
        <div className={styles.taille}>
          <TextesDePage espaces={["Reglages"]}>
            <TailleDuTexte />
          </TextesDePage>
        </div>

        <h2>{t("jeVeux")}</h2>
        <ul className={styles.envies}>
          {ENVIES.map(([cle, href]) => (
            <li key={cle}>
              <Link href={href} prefetch={false}>
                <strong>{t(`envies.${cle}`)}</strong>
                <span>{t(`enviesAide.${cle}`)}</span>
              </Link>
            </li>
          ))}
        </ul>

        <h2 id="dessins">{t("dessins")}</h2>
        <p>{t("dessinsTexte")}</p>
        <ul className={styles.signes}>
          {ALLERGENES.map((a) => (
            <li key={a}>
              <Picto nom={a} taille={26} />
              {tl(`allergene.${a}`)}
            </li>
          ))}
        </ul>
        <dl className={styles.reperes}>
          <div>
            <dt>
              <Etiquette genre="contient" picto={<Picto nom="lait" />}>
                {tl("allergene.lait")}
              </Etiquette>
            </dt>
            <dd>{t("trait.contient")}</dd>
          </div>
          <div>
            <dt>
              <Etiquette genre="traces" picto={<Picto nom="lait" />}>
                {tl("allergene.lait")}
              </Etiquette>
            </dt>
            <dd>{t("trait.traces")}</dd>
          </div>
          <div>
            <dt>
              <Etiquette genre="eviter">{te("pasPour")}</Etiquette>
            </dt>
            <dd>{t("trait.eviter")}</dd>
          </div>
          <div>
            <dt>
              <Etiquette genre="pratique" picto={<Picto nom="horloge" />}>
                {t("trait.repos")}
              </Etiquette>
            </dt>
            <dd>{t("trait.reposTexte")}</dd>
          </div>
          <div>
            <dt>
              <Etiquette genre="pratique">€ · €€ · €€€</Etiquette>
            </dt>
            <dd>{[1, 2, 3].map((n) => tr(`prixNiveaux.${n as 1 | 2 | 3}`)).join(", ")}</dd>
          </div>
          <div>
            <dt className={styles.remplacer}>
              <Picto nom="remplacer" taille={24} /> {tr("remplacerCourt")}
            </dt>
            <dd>{t("trait.remplacer")}</dd>
          </div>
        </dl>

        <h2>{t("bloque")}</h2>
        <p>
          {t("bloqueTexte")} <a href="mailto:contact@wikicook.fr">contact@wikicook.fr</a>
        </p>
        <p>
          <Link href="/accessibilite" prefetch={false}>
            {t("accessibilite")}
          </Link>
        </p>
      </main>
      <PiedDePage memePage="/aide" />
    </>
  );
}
