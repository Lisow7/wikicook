import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { EnTete } from "@/components/EnTete/EnTete";
import { PasPourTable } from "@/components/Etiquette/PasPourTable";
import { Picto } from "@/components/Etiquette/pictos";
import { Icone } from "@/components/Navigation/icones";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { REGIONS } from "@/lib/contenu/regions";
import { bilanDe } from "@/lib/data/etiquettes";
import { toutesLesFiches } from "@/lib/data/recettes";
import { choixDe, compterParChoix, dureesDe } from "@/lib/domain/choix";
import { pasPour } from "@/lib/domain/etiquettes";
import { alternatesTraduites } from "@/lib/referencement/adresses";
import { ChoixAccueil } from "./ChoixAccueil";
import styles from "./page.module.css";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  return hasLocale(routing.locales, locale) ? { alternates: alternatesTraduites("/", locale) } : {};
}

/** Au-delà, la région renvoie à sa page ; les suivantes n'apparaissent qu'avec une étiquette. */
const FICHES_PAR_REGION = 4;

/**
 * Accueil : la recherche et les régions sur téléphone (planche F16, D1) ; dès 600 px, trois portes
 * et les recettes de chaque région (planche F12, A2 et A3). À toutes les largeurs, les étiquettes
 * remplacent les régions par les recettes qui leur vont (`ChoixAccueil`).
 */
export default async function Accueil({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Accueil");
  const tr = await getTranslations("Recherche");
  const fiches = (await toutesLesFiches(locale)).map((f) => {
    const bilan = bilanDe(f);
    const durees = dureesDe(f);
    return {
      ...f,
      bilan,
      minutes: durees.minutes,
      choix: choixDe({ ...durees, prix: f.prix, regime: bilan.regime }),
    };
  });

  return (
    <>
      <EnTete actif="accueil" />
      <main className={styles.page}>
        <div className={styles.bande} aria-hidden="true">
          {REGIONS.map((r) => (
            <span key={r.id} style={{ background: `var(--region-${r.id})` }} />
          ))}
        </div>
        <div className={styles.ouverture}>
          <div>
            <h1 className={styles.titre}>{t("titre")}</h1>
            <p className={styles.promesse}>{t("promesse")}</p>
          </div>
          {/* Téléphone (planche F16, D1) : la recherche ici, le reste dans le menu du bas. */}
          <Link prefetch={false} href="/recherche" className={styles.chercher}>
            <Icone nom="chercher" />
            <span className={styles.lecteur}>{t("chercher")}</span>
            <span aria-hidden="true">{tr("indication")}</span>
          </Link>
          <nav aria-label={t("raccourcis")} className={styles.raccourcis}>
            <ol>
              <li>
                <Link prefetch={false} href="/recherche">
                  <span>01</span>
                  {t("chercher")}
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/avec-ce-que-j-ai">
                  <span>02</span>
                  {t("avecCeQueJai")}
                </Link>
              </li>
              <li>
                <Link prefetch={false} href="/lexique">
                  <span>03</span>
                  {t("lexique")}
                </Link>
              </li>
            </ol>
          </nav>
        </div>
        <ChoixAccueil
          comptes={compterParChoix(fiches.map((f) => f.choix))}
          pictos={{
            rapide: <Picto nom="horloge" />,
            vegetarien: <Picto nom="feuille" />,
            vegan: <Picto nom="feuille" />,
            prix: <b aria-hidden="true">€</b>,
          }}
        />
        <Link prefetch={false} href="/ma-table" className={styles.maTable}>
          <span>{t("maTable")}</span>
          <small>{t("maTableAide")}</small>
        </Link>
        <section aria-label={t("lesRecettes")} className={styles.regions}>
          <h2>
            <span>{t("parRegion")}</span>
            <span>{t("fiches", { n: fiches.length })}</span>
          </h2>
          <ul>
            {REGIONS.map((r) => {
              const deLaRegion = fiches
                .filter((f) => f.region === r.id)
                .sort((a, b) => a.titre.localeCompare(b.titre, locale));
              const adresse = {
                pathname: "/recettes/[region]",
                params: { region: r[locale].slug },
              } as const;
              return (
                <li
                  key={r.id}
                  style={{ "--couleur-region": `var(--region-${r.id})` } as CSSProperties}
                >
                  <Link href={adresse} prefetch={false} className={styles.region}>
                    <span aria-hidden="true" className={styles.couleur} />
                    <span className={styles.nomRegion}>
                      {r[locale].nom}
                      {/* Téléphone : le nom des plats, sans ouvrir chaque région. */}
                      <span className={styles.plats}>
                        {deLaRegion.map((f) => f.titre).join(", ") || t("fiches", { n: 0 })}
                      </span>
                    </span>
                    {deLaRegion.length > 0 && (
                      <small>
                        <span aria-hidden="true" className={styles.nombre}>
                          {deLaRegion.length}
                        </span>
                        <span className={styles.compte}>
                          {t("fiches", { n: deLaRegion.length })}
                        </span>
                      </small>
                    )}
                  </Link>
                  <ul className={styles.recettes} data-liste-table>
                    {deLaRegion.map((f, i) => (
                      <li
                        key={f.slug}
                        data-pas-pour={pasPour(f.bilan)}
                        data-choix={f.choix.join(" ")}
                        data-suite={i >= FICHES_PAR_REGION || undefined}
                        style={{ "--minutes": f.minutes } as CSSProperties}
                      >
                        <Link
                          href={{
                            pathname: "/recettes/[region]/[slug]",
                            params: { region: r[locale].slug, slug: f.slug },
                          }}
                          prefetch={false}
                        >
                          <span>
                            {f.titre}
                            <span className={styles.origine}>{r[locale].nom}</span>
                            <PasPourTable discret bilan={f.bilan} />
                          </span>
                          <small>{t("minutes", { n: f.minutes })}</small>
                        </Link>
                      </li>
                    ))}
                    {deLaRegion.length > FICHES_PAR_REGION && (
                      <li className={styles.toutVoir}>
                        <Link href={adresse} prefetch={false}>
                          {t("toutVoir")}
                          <span className={styles.lecteur}> : {r[locale].nom}</span>
                        </Link>
                      </li>
                    )}
                  </ul>
                </li>
              );
            })}
          </ul>
        </section>
      </main>
      <PiedDePage memePage="/" />
    </>
  );
}
