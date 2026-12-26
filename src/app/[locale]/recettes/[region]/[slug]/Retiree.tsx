import { getTranslations } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Plat } from "@/components/Plat/Plat";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Region } from "@/lib/contenu/regions";
import { toutesLesFiches, type RecetteRetiree } from "@/lib/data/recettes";
import styles from "./Retiree.module.css";

/** À la place d'une recette retirée (planche « Garder la main ») : pourquoi, et où aller ensuite. */
export async function Retiree({
  retiree,
  region,
  locale,
}: {
  retiree: RecetteRetiree;
  region: Region;
  locale: Locale;
}) {
  const t = await getTranslations("Recette");
  const tm = await getTranslations("Motifs");
  const voisines = (await toutesLesFiches(locale))
    .filter((f) => f.region === retiree.region)
    .slice(0, 3);
  const date = new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
    dateStyle: "long",
    timeZone: "Europe/Paris",
  });
  return (
    <>
      <EnTete
        bande={`var(--region-${retiree.region})`}
        retour={{
          href: { pathname: "/recettes/[region]", params: { region: region[locale].slug } },
          nom: region[locale].nom,
        }}
      />
      <main className={styles.page}>
        <p className={styles.nom}>{retiree.titre}</p>
        <h1>{t("retiree.titre")}</h1>
        <p>
          {t("retiree.motif", { motif: tm(retiree.motif) })}
          <br />
          {t("retiree.le", { date: date.format(new Date(retiree.le)) })}
        </p>
        <a href={getPathname({ locale, href: "/recherche" })} className={styles.bouton}>
          {t("retiree.chercher")}
        </a>
        {voisines.length > 0 ? (
          <section aria-labelledby="titre-voisines">
            <h2 id="titre-voisines">{t("retiree.voisines")}</h2>
            <ul className={styles.voisines}>
              {voisines.map((f) => (
                <li key={f.slug}>
                  <Link
                    prefetch={false}
                    href={{
                      pathname: "/recettes/[region]/[slug]",
                      params: { region: region[locale].slug, slug: f.slug },
                    }}
                    lang={f.langue}
                  >
                    {f.titre}
                    <Plat petit slug={f.slug} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        <p className={styles.contact}>
          {t("retiree.erreur")} <a href="mailto:contact@wikicook.fr">contact@wikicook.fr</a>
        </p>
      </main>
      <PiedDePage
        memePage={{
          pathname: "/recettes/[region]",
          params: { region: region[locale === "fr" ? "en" : "fr"].slug },
        }}
      />
    </>
  );
}
