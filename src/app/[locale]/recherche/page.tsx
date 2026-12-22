import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { captureException } from "@sentry/nextjs";
import { EnTete } from "@/components/EnTete/EnTete";
import { Carre } from "@/components/Etiquette/Carre";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { PasPourTable } from "@/components/Etiquette/PasPourTable";
import { Signes } from "@/components/Etiquette/Signes";
import { LimiteTable, TableEvite } from "@/components/Etiquette/TableEvite";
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
import { bilanEntree, bilansParAdresse } from "@/lib/data/etiquettes";
import { entreeParSlug } from "@/lib/data/lexique";
import { pasPour, type Bilan } from "@/lib/domain/etiquettes";
import { lienResultat } from "@/lib/recherche/liens";
import page from "./page.module.css";

type Recherche = { q?: string | string[]; genre?: string; temps?: string; region?: string };

const premier = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const TEMPS = [20, 45, 60] as const;
const FILTRES = "filtres";
const sansAccent = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}+/gu, "");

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
  const garder = (max: number | null, reg: string | null) =>
    duGenre.filter(
      (r) => (!max || Number(r.donnees.minutes) <= max) && (!reg || r.region_id === reg),
    );
  const liste = garder(temps, region);
  // Seulement les choix qui mènent à une recette, et celui déjà posé pour pouvoir le retirer.
  const choix = {
    temps: TEMPS.filter((n) => n === temps || garder(n, region).length > 0),
    regions: REGIONS.filter((r) => r.id === region || garder(temps, r.id).length > 0),
  };

  const lien = (changements: Partial<Record<keyof Recherche, string | null>>) => {
    const p = new URLSearchParams();
    const valeurs = { q, genre, temps: temps ? String(temps) : null, region, ...changements };
    for (const [cle, v] of Object.entries(valeurs)) if (v) p.set(cle, v);
    return `${action}?${p}`;
  };

  const trouve = q.length >= 2 && !erreur && total > 0;
  const nomRegion = REGIONS.find((r) => r.id === region)?.[locale].nom;
  /** Filtres posés, chacun avec l'adresse qui le retire. */
  const poses = filtres
    ? [
        ...(temps ? [{ nom: t("tempsMax", { n: temps }), href: lien({ temps: null }) }] : []),
        ...(nomRegion ? [{ nom: nomRegion, href: lien({ region: null }) }] : []),
      ]
    : [];

  return (
    <>
      <EnTete actif="chercher" q={q} />
      <main className={page.page} data-trouve={trouve || undefined}>
        <h1 className={trouve ? page.titre : styles.lecteur}>
          {trouve ? t(`titres.${genre ?? "tout"}`, { q }) : t("titre")}
        </h1>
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

        {q.length >= 2 && !erreur && total === 0 && (
          <AucunResultat q={q} action={action} locale={locale} />
        )}

        {trouve && (
          <>
            <div className={page.cote}>
              <nav aria-labelledby="genres" className={page.genres}>
                <p id="genres">{t("genres")}</p>
                <ul>
                  <li>
                    <a
                      className={etiquette.bouton}
                      href={lien({ genre: null, temps: null, region: null })}
                      aria-current={!genre ? "page" : undefined}
                    >
                      <Etiquette genre="pratique">
                        {t("tout")} <small>{total}</small>
                      </Etiquette>
                    </a>
                  </li>
                  {GENRES.filter((g) => totaux.get(g)).map((g) => (
                    <li key={g}>
                      <a
                        className={etiquette.bouton}
                        href={lien({ genre: g })}
                        aria-current={genre === g ? "page" : undefined}
                      >
                        <Etiquette genre="pratique">
                          {t(`genres_.${g}`)} <small>{totaux.get(g)}</small>
                        </Etiquette>
                      </a>
                    </li>
                  ))}
                </ul>
              </nav>
              {filtres && (
                <Filtres locale={locale} choix={choix} temps={temps} region={region} lien={lien} />
              )}
            </div>

            <div className={page.corps}>
              {tous[0] && !genre && <Reconnu r={tous[0]} q={q} />}
              {genre ? (
                <>
                  <div className={page.outils}>
                    {filtres && (
                      <button type="button" popoverTarget={FILTRES} className={page.filtrer}>
                        <Reglette />
                        {t("filtrer")}
                      </button>
                    )}
                    <p role="status" data-filtre={poses.length > 0 || undefined}>
                      {t("nbResultats", { n: liste.length })}
                    </p>
                    {poses.map((f) => (
                      <a key={f.nom} href={f.href} className={etiquette.bouton}>
                        <Etiquette genre="pratique">
                          <span className={styles.lecteur}>{t("retirerFiltre")} </span>
                          {f.nom} <span aria-hidden="true">×</span>
                        </Etiquette>
                      </a>
                    ))}
                    {filtres && <TableEvite />}
                  </div>
                  <ul className={page.liste} data-liste-table>
                    <LimiteTable bilans={liste.map(bilanTrouve)} />
                    {liste.map((r) => (
                      <LigneResultat key={r.slug} r={r} locale={locale} bilan={bilanTrouve(r)} />
                    ))}
                  </ul>
                </>
              ) : (
                GENRES.filter((g) => totaux.get(g)).map((g) => {
                  const groupe = tous.filter((r) => r.genre === g);
                  return (
                    <section key={g} aria-labelledby={`groupe-${g}`}>
                      <h2 id={`groupe-${g}`} className={styles.groupe}>
                        {t(`genres_.${g}`)}
                        {(totaux.get(g) ?? 0) > groupe.length && (
                          <a href={lien({ genre: g })}>{t("toutVoir")}</a>
                        )}
                      </h2>
                      <ul className={page.liste} data-liste-table>
                        {groupe.map((r) => (
                          <LigneResultat
                            key={r.slug}
                            r={r}
                            locale={locale}
                            bilan={bilanTrouve(r)}
                          />
                        ))}
                      </ul>
                    </section>
                  );
                })
              )}
            </div>
          </>
        )}
      </main>
    </>
  );
}

function Reglette() {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
    >
      <path d="M4 8h9M19 8h1M4 16h1M11 16h9" />
      <circle cx="16" cy="8" r="2.5" />
      <circle cx="8" cy="16" r="2.5" />
    </svg>
  );
}

/**
 * Temps et région : une feuille en bas de l'écran sur téléphone et tablette, ouverte par le
 * navigateur (`popover`, sans JavaScript) ; toujours ouverte à gauche sur ordinateur (F12, D1).
 */
async function Filtres({
  locale,
  choix,
  temps,
  region,
  lien,
}: {
  locale: Locale;
  choix: { temps: readonly number[]; regions: readonly (typeof REGIONS)[number][] };
  temps: number | null;
  region: string | null;
  lien: (changements: Partial<Record<keyof Recherche, string | null>>) => string;
}) {
  const t = await getTranslations("Recherche");
  return (
    <div
      id={FILTRES}
      popover="auto"
      role="group"
      aria-labelledby="titre-filtrer"
      className={page.filtres}
    >
      <h2 id="titre-filtrer">{t("filtrer")}</h2>
      <p>{t("filtreTemps")}</p>
      <ul className={etiquette.liste}>
        {choix.temps.map((n) => (
          <li key={n}>
            <a
              className={etiquette.bouton}
              href={lien({ temps: temps === n ? null : String(n) })}
              aria-current={temps === n || undefined}
            >
              <Etiquette genre="pratique">{t("tempsMax", { n })}</Etiquette>
            </a>
          </li>
        ))}
      </ul>
      <p>{t("filtreRegion")}</p>
      <ul className={etiquette.liste}>
        {choix.regions.map((r) => (
          <li key={r.id}>
            <a
              className={etiquette.bouton}
              href={lien({ region: region === r.id ? null : r.id })}
              aria-current={region === r.id || undefined}
            >
              <Etiquette genre="pratique" picto={<Carre region={r.id} />}>
                {r[locale].nom}
              </Etiquette>
            </a>
          </li>
        ))}
      </ul>
      <button type="button" popoverTarget={FILTRES} popoverTargetAction="hide">
        {t("fermer")}
      </button>
    </div>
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
  if (sansAccent(r.titre).includes(sansAccent(r.nom_trouve))) return null;
  return <p className={styles.meta}>{t("reconnu", { nom: r.nom_trouve, titre: r.titre })}</p>;
}

async function LigneResultat({ r, locale, bilan }: { r: Resultat; locale: Locale; bilan?: Bilan }) {
  const t = await getTranslations("Recherche");
  const d = r.donnees;
  const recette = r.genre === "recette";
  const entree = r.genre === "ingredient" ? entreeParSlug(r.slug) : undefined;
  const detail = {
    recette: [String(d.origine ?? "").split(" · ")[0], t("minutes", { n: Number(d.minutes) })]
      .filter(Boolean)
      .join(" · "),
    ingredient: r.sous_titre,
    mot: r.sous_titre,
    remplacement: r.sous_titre,
    region: t("recettes", { n: Number(d.recettes) }),
  }[r.genre];
  // « Coriandre en poudre · dhania » : le nom tapé, quand ce n'est pas celui du titre.
  const autreNom =
    entree && r.nom_trouve && !sansAccent(r.titre).includes(sansAccent(r.nom_trouve))
      ? r.nom_trouve
      : null;
  return (
    <li data-pas-pour={bilan && pasPour(bilan)}>
      <Link prefetch={false} href={lienResultat(r, locale)} className={styles.resultat}>
        <span className={styles.ligne}>
          {(recette || r.genre === "region") && <Carre region={r.region_id ?? r.slug} />}
          <span className={styles.titre}>
            {r.genre === "remplacement" ? t("remplacerTitre", { nom: r.titre }) : r.titre}
          </span>
          {autreNom && <small>{autreNom}</small>}
          {bilan && <Signes bilan={bilan} dessous />}
          {entree && <Signes bilan={bilanEntree(entree)} />}
        </span>
        {detail && <span className={`${styles.sousTitre} ${page.detail}`}>{detail}</span>}
        {bilan && <PasPourTable bilan={bilan} />}
      </Link>
    </li>
  );
}

/** Régions en étiquettes, avec leur couleur. */
function Regions({ locale, libelle }: { locale: Locale; libelle: string }) {
  return (
    <ul className={etiquette.liste} aria-label={libelle}>
      {REGIONS.map((r) => (
        <li key={r.id}>
          <Link
            prefetch={false}
            className={etiquette.bouton}
            href={{ pathname: "/recettes/[region]", params: { region: r[locale].slug } }}
          >
            <Etiquette genre="pratique" picto={<Carre region={r.id} />}>
              {r[locale].nom}
            </Etiquette>
          </Link>
        </li>
      ))}
    </ul>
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
        <Regions locale={locale} libelle={t("regions")} />
      </section>
      <p className={styles.astuce}>{t("astuce")}</p>
    </>
  );
}

async function AucunResultat({ q, action, locale }: { q: string; action: string; locale: Locale }) {
  const t = await getTranslations("Recherche");
  const mots = [...new Set(q.split(" "))].filter((m) => m.length >= 3);
  return (
    <div className={page.vide}>
      <div>
        <h2>{t("aucunTitre", { q })}</h2>
        <p>{t("aucunTexte")}</p>
        {mots.length > 1 && (
          <>
            <h3>{t("elargir")}</h3>
            <ul className={etiquette.liste}>
              {mots.map((m) => (
                <li key={m}>
                  <a className={etiquette.bouton} href={`${action}?q=${encodeURIComponent(m)}`}>
                    <Etiquette genre="pratique">{t("chercherMot", { mot: m })}</Etiquette>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
        <Link prefetch={false} href="/lexique" className={styles.tout}>
          {t("parcourirLexique")}
        </Link>
      </div>
      <div>
        <h3>{t("ouRegion")}</h3>
        <Regions locale={locale} libelle={t("regions")} />
      </div>
    </div>
  );
}
