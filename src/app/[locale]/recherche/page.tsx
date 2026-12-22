import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { captureException } from "@sentry/nextjs";
import { EnTete } from "@/components/EnTete/EnTete";
import { PasPourTable } from "@/components/Etiquette/PasPourTable";
import { ChampRecherche } from "@/components/Recherche/ChampRecherche";
import { Recents } from "@/components/Recherche/Recents";
import styles from "@/components/Recherche/Recherche.module.css";
import { getPathname, Link } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";
import { GENRES, type Genre } from "@/lib/contenu/indexRecherche";
import { REGIONS } from "@/lib/contenu/regions";
import {
  estGenre,
  nettoyer,
  rechercher,
  RechercheIndisponible,
  type Resultat,
} from "@/lib/data/recherche";
import { bilansParAdresse } from "@/lib/data/etiquettes";
import { pasPour, type Bilan } from "@/lib/domain/etiquettes";
import { lienResultat } from "@/lib/recherche/liens";
import page from "./page.module.css";

type Recherche = { q?: string | string[]; genre?: string; temps?: string; region?: string };

const premier = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const TEMPS = [20, 45, 60] as const;

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/recherche">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Recherche" });
  return { title: t("titre"), robots: { index: false, follow: true } };
}

/** Recherche universelle (F4, planche J3 A et B) : rendue par le serveur, fonction SQL. */
export default async function PageRecherche({
  params,
  searchParams,
}: PageProps<"/[locale]/recherche">) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Recherche");
  const sp = (await searchParams) as Recherche;

  const q = nettoyer(premier(sp.q));
  const genre = estGenre(sp.genre) ? sp.genre : null;
  const temps = TEMPS.find((n) => String(n) === sp.temps) ?? null;
  const region = REGIONS.find((r) => r.id === sp.region)?.id ?? null;
  const action = getPathname({ locale, href: "/recherche" });

  let tous: Resultat[] = [];
  let duGenre: Resultat[] = [];
  let erreur = false;
  if (q.length >= 2) {
    try {
      [tous, duGenre] = await Promise.all([
        rechercher(q, null, 3),
        genre ? rechercher(q, genre, 50) : Promise.resolve([]),
      ]);
    } catch (e) {
      erreur = true;
      if (e instanceof RechercheIndisponible) console.error(e.message);
      else captureException(e);
    }
  }

  // Étiquettes rouges de « ma table » : dans la page de tous, montrées sur l'appareil.
  const bilans = await bilansParAdresse([...tous, ...duGenre].filter((r) => r.genre === "recette"));
  const bilanTrouve = (r: Resultat) =>
    r.genre === "recette" ? bilans.get(`${r.region_id}/${r.slug}`) : undefined;

  const totaux = new Map<Genre, number>();
  for (const r of tous) totaux.set(r.genre, Number(r.total));
  const total = [...totaux.values()].reduce((a, b) => a + b, 0);
  const filtres = genre === "recette";
  const liste = duGenre.filter(
    (r) => (!temps || Number(r.donnees.minutes) <= temps) && (!region || r.region_id === region),
  );

  const lien = (changements: Partial<Record<keyof Recherche, string | null>>) => {
    const p = new URLSearchParams();
    const valeurs = { q, genre, temps: temps ? String(temps) : null, region, ...changements };
    for (const [cle, v] of Object.entries(valeurs)) if (v) p.set(cle, v);
    return `${action}?${p}`;
  };

  return (
    <>
      <EnTete actif="chercher" q={q} />
      <main className={page.page}>
        <h1 className={styles.lecteur}>{q ? t("titreAvec", { q }) : t("titre")}</h1>
        {/* Dès 1 200 px, la recherche de la barre suffit : un seul champ à l'écran. */}
        <div className={page.champ}>
          <ChampRecherche
            action={action}
            valeurInitiale={q}
            autoFocus={!q}
            libelle={t("libelle")}
            indication={t("indication")}
            effacer={t("effacer")}
            classes={{ zone: styles.barre, champ: styles.champ, effacer: styles.effacer }}
          />
        </div>

        {!q && <Accueil action={action} locale={locale} />}

        {q.length === 1 && <p className={styles.message}>{t("tropCourt")}</p>}

        {erreur && (
          <div className={styles.encadre} role="alert">
            <h2>{t("erreurTitre")}</h2>
            <p>{t("erreurTexte")}</p>
            <a className={styles.tout} href={lien({})}>
              {t("reessayer")}
            </a>
          </div>
        )}

        {q.length >= 2 && !erreur && total === 0 && <AucunResultat q={q} action={action} />}

        {q.length >= 2 && !erreur && total > 0 && (
          <>
            <nav aria-label={t("genres")} className={styles.onglets}>
              <a
                href={lien({ genre: null, temps: null, region: null })}
                aria-current={!genre ? "page" : undefined}
              >
                {t("tout", { n: total })}
              </a>
              {GENRES.filter((g) => totaux.get(g)).map((g) => (
                <a
                  key={g}
                  href={lien({ genre: g })}
                  aria-current={genre === g ? "page" : undefined}
                >
                  {t(`genres_.${g}`, { n: totaux.get(g) ?? 0 })}
                </a>
              ))}
            </nav>

            {tous[0] && !genre && <Reconnu r={tous[0]} q={q} />}

            {filtres && (
              <>
                <p className={styles.filtresTitre}>{t("filtreTemps")}</p>
                <div className={styles.filtres}>
                  {TEMPS.map((n) => (
                    <a
                      key={n}
                      href={lien({ temps: temps === n ? null : String(n) })}
                      aria-current={temps === n}
                    >
                      {t("tempsMax", { n })}
                    </a>
                  ))}
                </div>
                <p className={styles.filtresTitre}>{t("filtreRegion")}</p>
                <div className={styles.filtres}>
                  {REGIONS.map((r) => (
                    <a
                      key={r.id}
                      href={lien({ region: region === r.id ? null : r.id })}
                      aria-current={region === r.id}
                    >
                      {r[locale].nom}
                    </a>
                  ))}
                </div>
              </>
            )}

            {genre ? (
              <>
                <p className={styles.meta} role="status">
                  {t("nbResultats", { n: liste.length })}
                </p>
                <ul className={styles.resultats} data-liste-table>
                  {liste.map((r) => (
                    <LigneResultat key={r.slug} r={r} locale={locale} bilan={bilanTrouve(r)} />
                  ))}
                </ul>
              </>
            ) : (
              GENRES.filter((g) => totaux.get(g)).map((g) => (
                <section key={g} aria-labelledby={`groupe-${g}`}>
                  <h2 id={`groupe-${g}`} className={styles.groupe}>
                    {t(`genres_.${g}`, { n: totaux.get(g) ?? 0 })}
                    {(totaux.get(g) ?? 0) > 3 && <a href={lien({ genre: g })}>{t("toutVoir")}</a>}
                  </h2>
                  <ul className={styles.resultats} data-liste-table>
                    {tous
                      .filter((r) => r.genre === g)
                      .map((r) => (
                        <LigneResultat key={r.slug} r={r} locale={locale} bilan={bilanTrouve(r)} />
                      ))}
                  </ul>
                </section>
              ))
            )}
          </>
        )}
      </main>
    </>
  );
}

/** « cilantro » = coriandre : le nom reconnu est dit en clair (planche J3, A2 et A3). */
async function Reconnu({ r, q }: { r: Resultat; q: string }) {
  const t = await getTranslations("Recherche");
  if (!r.nom_trouve || r.score < 2) {
    return r.score < 2 ? (
      <p className={styles.meta}>{t("corrige", { titre: r.titre, q })}</p>
    ) : null;
  }
  const n = (s: string) =>
    s
      .toLowerCase()
      .normalize("NFD")
      .replace(/\p{M}+/gu, "");
  if (n(r.titre).includes(n(r.nom_trouve))) return null;
  return <p className={styles.meta}>{t("reconnu", { nom: r.nom_trouve, titre: r.titre })}</p>;
}

async function LigneResultat({ r, locale, bilan }: { r: Resultat; locale: Locale; bilan?: Bilan }) {
  const t = await getTranslations("Recherche");
  const d = r.donnees;
  let detail = r.sous_titre;
  if (r.genre === "recette") {
    detail = [d.origine, t("minutes", { n: Number(d.minutes) })].filter(Boolean).join(" · ");
  } else if (r.genre === "ingredient" || r.genre === "mot") {
    detail = d.aussi ? `${r.sous_titre} · ${t("aussi", { noms: String(d.aussi) })}` : r.sous_titre;
  }
  const droite =
    r.genre === "recette"
      ? t(`statut.${String(d.statut)}`)
      : r.genre === "remplacement"
        ? t("options", { n: Number(d.options) })
        : r.genre === "region"
          ? t("recettes", { n: Number(d.recettes) })
          : "";
  return (
    <li data-pas-pour={bilan && pasPour(bilan)}>
      <Link prefetch={false} href={lienResultat(r, locale)} className={styles.resultat}>
        <span className={styles.genre} data-genre={r.genre}>
          {t(`genre.${r.genre}`)}
          {droite && <span>{droite}</span>}
        </span>
        <span className={styles.titre}>
          {r.region_id && r.genre === "recette" && (
            <span
              className={styles.carre}
              aria-hidden="true"
              style={{ "--couleur-region": `var(--region-${r.region_id})` } as CSSProperties}
            />
          )}
          {r.genre === "remplacement" ? t("remplacerTitre", { nom: r.titre }) : r.titre}
        </span>
        {detail && <span className={styles.sousTitre}>{detail}</span>}
        {r.genre === "ingredient" && d.peutContenir ? (
          <span className={styles.alerte}>{t("peutContenir")}</span>
        ) : null}
        {bilan && <PasPourTable bilan={bilan} />}
      </Link>
    </li>
  );
}

async function Accueil({ action, locale }: { action: string; locale: Locale }) {
  const t = await getTranslations("Recherche");
  return (
    <>
      <Link prefetch={false} href="/avec-ce-que-j-ai" className={styles.raccourci}>
        <span aria-hidden="true">
          <svg
            width="22"
            height="22"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M4 7h16l-1.5 11h-13z" />
            <path d="M9 7V5h6v2" />
          </svg>
        </span>
        <span>
          <strong>{t("avecTitre")}</strong>
          <small>{t("avecTexte")}</small>
        </span>
      </Link>
      <Recents action={action} />
      <section aria-labelledby="parcourir" className={styles.parcourir}>
        <h2 id="parcourir" className={styles.groupe}>
          {t("parcourir")}
        </h2>
        <ul className={`${styles.resultats} ${styles.sansFilet}`}>
          <li>
            <Link prefetch={false} href="/lexique" className={styles.resultat}>
              <span className={styles.titre}>{t("lexique")}</span>
              <span className={styles.sousTitre}>{t("lexiqueTexte")}</span>
            </Link>
          </li>
        </ul>
        <ul className={styles.listePuces} aria-label={t("regions")}>
          {REGIONS.map((r) => (
            <li key={r.id}>
              <Link
                prefetch={false}
                href={{ pathname: "/recettes/[region]", params: { region: r[locale].slug } }}
              >
                {r[locale].nom}
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <p className={styles.astuce}>{t("astuce")}</p>
    </>
  );
}

async function AucunResultat({ q, action }: { q: string; action: string }) {
  const t = await getTranslations("Recherche");
  const mots = q.split(" ").filter((m) => m.length >= 3);
  return (
    <div className={styles.vide}>
      <h2>{t("aucunTitre", { q })}</h2>
      <p>{t("aucunTexte")}</p>
      {mots.length > 1 && (
        <>
          <p className={styles.groupe}>{t("elargir")}</p>
          <ul className={styles.listePuces}>
            {mots.map((m) => (
              <li key={m}>
                <a href={`${action}?q=${encodeURIComponent(m)}`}>{t("chercherMot", { mot: m })}</a>
              </li>
            ))}
          </ul>
        </>
      )}
      <p>
        <Link prefetch={false} href="/lexique" className={styles.tout}>
          {t("parcourirLexique")}
        </Link>
      </p>
    </div>
  );
}
