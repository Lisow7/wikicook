import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { captureException } from "@sentry/nextjs";
import { EnTete } from "@/components/EnTete/EnTete";
import { PasPourTable } from "@/components/Etiquette/PasPourTable";
import { Signes } from "@/components/Etiquette/Signes";
import { LimiteTable } from "@/components/Etiquette/TableEvite";
import { Plat } from "@/components/Plat/Plat";
import { ChoixIngredients, type Choisi } from "@/components/Recherche/ChoixIngredients";
import styles from "@/components/Recherche/Recherche.module.css";
import { ecrireDureeRecette } from "@/i18n/duree";
import { getPathname, Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { alternatesTraduites } from "@/lib/referencement/adresses";
import { estIngredient } from "@/lib/contenu/lexique";
import { regionParId } from "@/lib/contenu/regions";
import { dureesParAdresse } from "@/lib/data/durees";
import { bilansParAdresse } from "@/lib/data/etiquettes";
import { entreeParSlug } from "@/lib/data/lexique";
import { trouveesDansLaLangue } from "@/lib/data/resultats";
import { pasPour } from "@/lib/domain/etiquettes";
import {
  avecCeQueJai,
  nettoyer,
  rechercher,
  RechercheIndisponible,
  type RecetteTrouvee,
} from "@/lib/data/recherche";
import page from "../recherche/page.module.css";

type Params = { i?: string | string[]; ajout?: string | string[]; placard?: string };
/** Proposés d'un geste quand rien n'est encore choisi (planche « sans se perdre »). */
const COURANTS = ["oignon", "oeuf", "tomate", "riz", "poulet", "pois-chiche"];
const liste = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []);

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/avec-ce-que-j-ai">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Moteurs.avec" });
  return {
    title: t("titre"),
    description: t("description"),
    alternates: alternatesTraduites("/avec-ce-que-j-ai", locale as Locale),
  };
}

/** « Avec ce que j'ai » (CA4.4, planche J3 C1-C2) : fiches triées par ingrédients présents. */
export default async function PageAvec({
  params,
  searchParams,
}: PageProps<"/[locale]/avec-ce-que-j-ai">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Avec");
  const sp = (await searchParams) as Params;
  const placard = sp.placard !== "non";

  const choisis: Choisi[] = [];
  const ajouter = (slug: string) => {
    const e = entreeParSlug(slug, locale);
    if (e && estIngredient(e.categorie) && !choisis.some((c) => c.slug === slug)) {
      choisis.push({ slug, nom: e.nom });
    }
  };
  liste(sp.i).slice(0, 30).forEach(ajouter);

  let resultats: RecetteTrouvee[] | null = null;
  let erreur = false;
  let inconnu: string | undefined;
  try {
    // Sans JavaScript, le texte tapé est résolu ici : le premier ingrédient trouvé.
    const ajout = nettoyer(liste(sp.ajout)[0]);
    if (ajout.length >= 2) {
      const [trouve] = await rechercher(ajout, "ingredient", 1);
      if (trouve) ajouter(trouve.slug);
      else inconnu = ajout;
    }
    if (choisis.length) {
      const trouvees = await avecCeQueJai(
        choisis.map((c) => c.slug),
        placard,
      );
      resultats = await trouveesDansLaLangue(trouvees, locale);
    }
  } catch (e) {
    erreur = true;
    if (e instanceof RechercheIndisponible) console.error(e.message);
    else captureException(e);
  }

  // Étiquettes rouges de « ma table » : dans la page de tous, montrées sur l'appareil.
  const bilans = await bilansParAdresse(resultats ?? []);
  const durees = await dureesParAdresse();
  const duree = await ecrireDureeRecette();
  const action = getPathname({ locale, href: "/avec-ce-que-j-ai" });
  const fleche = <span className={styles.fleche}> → </span>;

  return (
    <>
      <EnTete actif="avec" />
      <main className={page.page}>
        <h1>{t("question")}</h1>
        <ChoixIngredients
          // La clé force un nouvel état quand la page change (ingrédients venus de l'adresse).
          key={choisis.map((c) => c.slug).join(",") + String(placard) + (inconnu ?? "")}
          action={action}
          initiaux={choisis}
          placardInitial={placard}
          courants={COURANTS.flatMap((slug) => {
            const e = entreeParSlug(slug, locale);
            return e ? [{ slug, nom: e.nom }] : [];
          })}
          inconnu={inconnu}
        />

        {erreur && (
          <div className={styles.encadre} role="alert">
            <h2>{t("erreurTitre")}</h2>
            <p>{t("erreurTexte")}</p>
          </div>
        )}

        {resultats && (
          <section aria-labelledby="recettes-trouvees">
            <h2 id="recettes-trouvees" className={styles.groupe}>
              {t("nbRecettes", { n: resultats.length })}
            </h2>
            {resultats.length === 0 ? (
              <p className={styles.message}>{t("aucune")}</p>
            ) : (
              <ul className={`${styles.resultats} ${styles.sansFilet}`} data-liste-table>
                <LimiteTable
                  bilans={resultats.map((r) => bilans.get(`${r.region_id}/${r.slug}`))}
                />
                {resultats.map((r) => {
                  const region = regionParId(r.region_id);
                  const bilan = bilans.get(`${r.region_id}/${r.slug}`);
                  const pct = Math.round((100 * r.presents) / r.total);
                  const aGouter = r.manques.filter((m) => m.a_gouter);
                  const autres = r.manques.filter((m) => !m.a_gouter);
                  return (
                    <li key={r.slug} data-pas-pour={bilan && pasPour(bilan)}>
                      <Link
                        prefetch={false}
                        href={{
                          pathname: "/recettes/[region]/[slug]",
                          params: { region: region?.[locale].slug ?? "", slug: r.slug },
                        }}
                        className={styles.resultat}
                      >
                        <Plat petit slug={r.slug} />
                        <span className={styles.ligne}>
                          <span className={styles.titre}>{r.titre}</span>
                        </span>
                        <span className={styles.sousTitre}>
                          {[
                            region?.[locale].nom,
                            duree(
                              durees.get(`${r.region_id}/${r.slug}`) ?? {
                                minutes: r.minutes,
                                attente: 0,
                              },
                            ),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                        <span className={styles.jauge}>
                          <span aria-hidden="true">
                            <span style={{ width: `${pct}%` }} />
                          </span>
                          <span>{t("sur", { n: r.presents, total: r.total, pct })}</span>
                        </span>
                        {r.remplaces.length > 0 && (
                          <span className={styles.manques}>
                            {t("remplaces")}{" "}
                            {r.remplaces.map((m, k) => (
                              <span key={m.slug}>
                                {k > 0 && " · "}
                                <b>{m.nom}</b>
                                {fleche}
                                {m.par}
                              </span>
                            ))}
                          </span>
                        )}
                        {r.manques.length > 0 && (
                          <span className={styles.manques}>
                            {t("manque")}{" "}
                            {[
                              ...autres.map((m) =>
                                m.omissible ? t("omissible", { nom: m.nom }) : m.nom,
                              ),
                              ...(aGouter.length
                                ? [t("aGouter", { liste: aGouter.map((m) => m.nom).join(", ") })]
                                : []),
                            ].join(" · ")}
                          </span>
                        )}
                        {bilan && <Signes bilan={bilan} dessous />}
                        {bilan && <PasPourTable bilan={bilan} />}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
            <p className={styles.meta}>{t("tri")}</p>
          </section>
        )}
      </main>
    </>
  );
}
