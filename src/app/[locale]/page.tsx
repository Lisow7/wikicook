import type { Metadata } from "next";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { DonneesStructurees } from "@/components/DonneesStructurees/DonneesStructurees";
import { EnTete } from "@/components/EnTete/EnTete";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import { Picto } from "@/components/Etiquette/pictos";
import { Icone } from "@/components/Navigation/icones";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Plat } from "@/components/Plat/Plat";
import { ecrireDureeRecette } from "@/i18n/duree";
import { getPathname, Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { REGIONS, type Region } from "@/lib/contenu/regions";
import { lAccueil } from "@/lib/data/accueil";
import { compterParChoix } from "@/lib/domain/choix";
import { pasPour, REGIMES } from "@/lib/domain/etiquettes";
import { alternatesTraduites } from "@/lib/referencement/adresses";
import { siteJsonLd } from "@/lib/referencement/site";
import { ChoixAccueil, Trouvees } from "./_accueil/ChoixAccueil";
import { Plateau } from "./_accueil/Plateau";
import { SousLaMain } from "./_accueil/SousLaMain";
import styles from "./page.module.css";

/** Refaite chaque jour : l'ordre du plateau et le mot du jour changent. */
export const revalidate = 86400;

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return {};
  const t = await getTranslations({ locale, namespace: "Moteurs.accueil" });
  return {
    title: { absolute: t("titre") },
    description: t("description"),
    alternates: alternatesTraduites("/", locale),
  };
}

/**
 * Accueil (planche « L'accueil passe à table », version A) : un plateau de plats à faire tourner,
 * huit nappes pour les régions, les ingrédients qu'on a sous la main et le mot du jour. Une étiquette
 * choisie ne laisse que ses recettes sur le plateau, et les liste juste dessous.
 */
export default async function Accueil({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Accueil");
  const tr = await getTranslations("Recherche");
  const ts = await getTranslations("Surprise");
  const te = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  const duree = await ecrireDureeRecette();
  const { fiches, ingredients, mot } = await lAccueil(locale);

  const adresse = (f: { region: Region; slug: string }) =>
    ({
      pathname: "/recettes/[region]/[slug]",
      params: { region: f.region[locale].slug, slug: f.slug },
    }) as const;

  const plats = fiches.map((f) => ({
    slug: f.slug,
    titre: f.titre,
    lieu: f.lieu,
    minutes: f.minutes,
    duree: duree(f),
    region: f.region.id,
    href: getPathname({ locale, href: adresse(f) }),
    choix: f.choix.join(" "),
    pasPour: pasPour(f.bilan),
  }));
  const comptes = compterParChoix(fiches.map((f) => f.choix));
  // Les 16 étiquettes rouges, écrites une fois pour toutes les recettes.
  const raisons = Object.fromEntries([
    ...ALLERGENES.map((a) => [
      a,
      <Etiquette key={a} genre="eviter" picto={<Picto nom={a} taille={18} />}>
        {tl(`allergene.${a}`)}
      </Etiquette>,
    ]),
    ...REGIMES.map((r) => [
      r,
      <Etiquette key={r} genre="eviter">
        {te(`refuseCourt.${r}`)}
      </Etiquette>,
    ]),
  ]);

  return (
    <>
      <DonneesStructurees donnees={siteJsonLd()} />
      <EnTete actif="accueil" />
      <main className={styles.page}>
        <div className={styles.duo}>
          <div className={styles.ouverture}>
            <h1>
              {t.rich("titre", {
                // Le moment vient de l'appareil (data-moment) : la page est la même pour tous.
                moment: () => (
                  <span
                    className={styles.moment}
                    data-midi={t("moment.midi")}
                    data-soir={t("moment.soir")}
                  />
                ),
              })}
            </h1>
            <p className={styles.promesse}>{t("promesse")}</p>
            {/* Téléphone : la recherche ici ; ailleurs, elle est déjà dans la barre ou le rail. */}
            <Link prefetch={false} href="/recherche" className={styles.chercher}>
              <Icone nom="chercher" />
              <span className={styles.lecteur}>{t("chercher")}</span>
              <span aria-hidden="true">{tr("indication")}</span>
            </Link>
            <ChoixAccueil
              comptes={comptes}
              pictos={{
                rapide: <Picto nom="horloge" />,
                vegetarien: <Picto nom="feuille" />,
                vegan: <Picto nom="feuille" />,
                prix: <b aria-hidden="true">€</b>,
              }}
            />
          </div>
          <Plateau plats={plats} />
        </div>

        <section aria-label={t("lesRecettes")} className={styles.recettes}>
          <Trouvees plats={plats} comptes={comptes} raisons={raisons} />
        </section>

        <Link prefetch={false} href="/surprends-moi" className={styles.surprise}>
          {/* eslint-disable-next-line @next/next/no-img-element -- dessin vectoriel, sans taille à choisir. */}
          <img src="/dessins/cloche.svg" alt="" width={72} height={72} loading="lazy" />
          <span>
            <b>{ts("titre")}</b>
            <small>{ts("entree")}</small>
          </span>
        </Link>
        <Link prefetch={false} href="/recettes" className={styles.suite}>
          <span>{t("toutes")}</span>
          <small>{t("recettes", { n: fiches.length })}</small>
        </Link>
        <Link prefetch={false} href="/ma-table" className={`${styles.suite} ${styles.maTable}`}>
          <span>{t("maTable")}</span>
          <small>{t("maTableAide")}</small>
        </Link>

        <section aria-labelledby="regions" className={styles.regions}>
          <h2 id="regions">{t("regions")}</h2>
          <ul>
            {REGIONS.map((r) => {
              const deLaRegion = fiches.filter((f) => f.region.id === r.id);
              return (
                <li key={r.id}>
                  <Link
                    prefetch={false}
                    href={{ pathname: "/recettes/[region]", params: { region: r[locale].slug } }}
                    data-nappe={r.id}
                  >
                    <b>
                      {/* « Sud-Est » ne se coupe pas au trait d'union. */}
                      {r[locale].nom.split(" ").map((m, i) => (
                        <span key={m}>
                          {i > 0 && " "}
                          <span>{m}</span>
                        </span>
                      ))}
                    </b>
                    <small>{t("recettes", { n: deLaRegion.length })}</small>
                    {deLaRegion.slice(0, 2).map((f) => (
                      <Plat key={f.slug} petit slug={f.slug} />
                    ))}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>

        <div className={styles.bas}>
          <section aria-labelledby="sous-la-main">
            <h2 id="sous-la-main">{t("main")}</h2>
            <SousLaMain
              action={getPathname({ locale, href: "/avec-ce-que-j-ai" })}
              ingredients={ingredients}
              recettes={fiches.map(({ slug, avec }) => ({ slug, avec }))}
            />
          </section>
          {mot?.recette && (
            <section aria-labelledby="mot-du-jour" className={styles.mot}>
              <div>
                <p id="mot-du-jour" className={styles.motTitre}>
                  {t("mot")}
                </p>
                <h2>
                  <Link
                    prefetch={false}
                    href={{ pathname: "/lexique/[slug]", params: { slug: mot.slug } }}
                  >
                    {mot.nom}
                  </Link>
                </h2>
                <p>{mot.definition}</p>
              </div>
              <Link prefetch={false} href={adresse(mot.recette)}>
                <Plat petit slug={mot.recette.slug} />
                <span>{mot.recette.titre}</span>
              </Link>
            </section>
          )}
        </div>
      </main>
      <PiedDePage memePage="/" />
    </>
  );
}
