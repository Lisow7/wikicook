import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Bouton } from "@/components";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import styles from "../reglages/reglages.module.css";

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/desabonnement">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Desabonnement" });
  return { title: t("titre"), robots: { index: false, follow: false } };
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const TYPES = ["signalement", "modifications", "tout"] as const;

function un(v: string | string[] | undefined): string {
  return typeof v === "string" ? v : "";
}

/**
 * « Ne plus recevoir ces e-mails » (planche J6 A7), ouverte depuis le lien de l'e-mail, sans
 * connexion. Un bouton confirme : un simple passage sur la page ne désinscrit pas (les antivirus
 * de messagerie ouvrent les liens). Le bouton poste un formulaire HTML : aucun JavaScript requis.
 */
export default async function PageDesabonnement({
  params,
  searchParams,
}: PageProps<"/[locale]/desabonnement">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Desabonnement");
  const q = await searchParams;
  const jeton = un(q.j);
  const type = TYPES.find((x) => x === un(q.t));
  const valide = UUID.test(jeton) && type !== undefined;

  let contenu;
  if (un(q.fait) === "1") {
    contenu = (
      <>
        <h2 className={styles.rubrique}>{t("faitTitre")}</h2>
        <p className={styles.texte} role="status">
          {t("fait")}
        </p>
        <p className={styles.texte}>
          <Link prefetch={false} href="/reglages/emails">
            {t("reglages")}
          </Link>
        </p>
      </>
    );
  } else if (un(q.erreur) === "1") {
    contenu = (
      <p className={styles.texte} role="alert">
        {t("erreur")}
      </p>
    );
  } else if (!valide || un(q.invalide) === "1") {
    contenu = (
      <>
        <p className={styles.texte} role="alert">
          {t("invalide")}
        </p>
        <p className={styles.texte}>
          <Link prefetch={false} href="/reglages/emails">
            {t("reglages")}
          </Link>
        </p>
      </>
    );
  } else {
    const action = `/api/avis/desabonner?j=${jeton}&t=${type}&l=${locale}`;
    contenu = (
      <>
        <p className={styles.texte}>{t(`quoi.${type}`)}</p>
        <form method="post" action={action} className={styles.formulaire}>
          <Bouton type="submit" variante="plein">
            {t("confirmer")}
          </Bouton>
        </form>
        <p className={styles.aide}>{t("aide")}</p>
      </>
    );
  }

  return (
    <>
      <EnTetePage retour="/" libelleRetour={t("accueil")} titre={t("titre")} />
      <main className={styles.page}>{contenu}</main>
    </>
  );
}
