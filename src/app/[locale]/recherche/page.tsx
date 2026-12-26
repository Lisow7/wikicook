import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { captureException } from "@sentry/nextjs";
import { EnTete } from "@/components/EnTete/EnTete";
import { Icone } from "@/components/Navigation/icones";
import { Carre } from "@/components/Etiquette/Carre";
import { Plat } from "@/components/Plat/Plat";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { PasPourTable } from "@/components/Etiquette/PasPourTable";
import { Signes } from "@/components/Etiquette/Signes";
import { LimiteTable, TableEvite } from "@/components/Etiquette/TableEvite";
import { ChampRecherche } from "@/components/Recherche/ChampRecherche";
import { Appel } from "@/components/Demander/Appel";
import { DemandeTrouvee } from "@/components/Demander/DemandeTrouvee";
import demander from "@/components/Demander/Demander.module.css";
import { Casserole } from "@/components/Sauver/Casserole";
import { Recents } from "@/components/Recherche/Recents";
import styles from "@/components/Recherche/Recherche.module.css";
import { ecrireDureeRecette } from "@/i18n/duree";
import { getPathname, Link } from "@/i18n/navigation";
import { TextesDePage } from "@/i18n/TextesDePage";
import { routing, type Locale } from "@/i18n/routing";
import { GENRES, type Genre } from "@/lib/contenu/indexRecherche";
import { REGIONS } from "@/lib/contenu/regions";
import { entreeDe } from "@/lib/contenu/schema";
import { souciCherche, type Souci } from "@/lib/contenu/soucis";
import { cleSiteTurnstile } from "@/lib/contribuer/turnstile";
import { ardoise } from "@/lib/data/ardoise";
import { estGenre, nettoyer, RechercheIndisponible, type Resultat } from "@/lib/data/recherche";
import { chercher } from "@/lib/data/resultats";
import { dureesParAdresse } from "@/lib/data/durees";
import { bilanDe, bilanEntree, bilansParAdresse } from "@/lib/data/etiquettes";
import { entreeParSlug, leLexique } from "@/lib/data/lexique";
import { toutesLesFiches } from "@/lib/data/recettes";
import { lesSoucis } from "@/lib/data/soucis";
import { ALLERGENES, type Entree } from "@/lib/contenu/lexique";
import { dureesDe, dureeTotale, estRapide } from "@/lib/domain/choix";
import { pasPour, remplacementPour, type Bilan } from "@/lib/domain/etiquettes";
import { avecArticle } from "@/lib/domain/article";
import { demandeVisee, type DemandeAffichee } from "@/lib/domain/demandes";
import { aEviter, ditSans } from "@/lib/domain/recherche";
import { lienResultat } from "@/lib/recherche/liens";
import page from "./page.module.css";

type Recherche = { q?: string | string[]; genre?: string; temps?: string; region?: string };

const premier = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
const TEMPS = [20, 45, 60] as const;
/** Résultats montrés par genre sous « Tout » ; la suite est derrière « Tout voir ». */
const PAR_GROUPE = 4;
/** Recettes proposées quand il n'y a rien pour cette recherche. */
const RAPIDES = 4;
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
  const evite = aEviter(q);
  /** « sauce trop liquide » : on ne cherche pas une recette, on veut sauver son plat. */
  const souci = evite ? undefined : souciCherche(lesSoucis(), q);
  if (q.length >= 2 && !evite) {
    try {
      const trouves = await chercher(q, null, 50, locale);
      const rang = new Map<Genre, number>();
      tous = trouves.filter((r) => {
        rang.set(r.genre, (rang.get(r.genre) ?? 0) + 1);
        return rang.get(r.genre)! <= PAR_GROUPE;
      });
      duGenre = trouves.filter((r) => r.genre === genre);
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

  // La base ne compte que la cuisine : l'attente vient de la fiche, pour l'affichage et le filtre.
  const durees = await dureesParAdresse();
  const dureeTrouvee = (r: Resultat) =>
    durees.get(`${r.region_id}/${r.slug}`) ?? { minutes: Number(r.donnees.minutes), attente: 0 };

  const totaux = new Map<Genre, number>();
  for (const r of tous) totaux.set(r.genre, Number(r.total));
  const total = [...totaux.values()].reduce((a, b) => a + b, 0);
  const filtres = genre === "recette";
  const garder = (max: number | null, reg: string | null) =>
    duGenre.filter(
      (r) => (!max || dureeTotale(dureeTrouvee(r)) <= max) && (!reg || r.region_id === reg),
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

        {evite && <Eviter evite={evite} locale={locale} />}

        {souci && <SauverSonPlat souci={souci} locale={locale} />}

        {q.length >= 2 && !evite && !souci && !erreur && total === 0 && (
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
                        <Icone nom="reglages" taille={20} />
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
                      <LigneResultat
                        key={r.slug}
                        r={r}
                        locale={locale}
                        bilan={bilanTrouve(r)}
                        durees={dureeTrouvee(r)}
                      />
                    ))}
                  </ul>
                </>
              ) : (
                GENRES.filter((g) => totaux.get(g)).map((g) => {
                  const groupe = tous.filter((r) => r.genre === g);
                  return (
                    <section key={g} aria-labelledby={`groupe-${g}`}>
                      <div className={styles.groupe}>
                        <h2 id={`groupe-${g}`}>{t(`genres_.${g}`)}</h2>
                        {(totaux.get(g) ?? 0) > groupe.length && (
                          <a href={lien({ genre: g })}>
                            {t("toutVoir")}
                            <span className={styles.lecteur}> : {t(`genres_.${g}`)}</span>
                          </a>
                        )}
                      </div>
                      <ul className={page.liste} data-liste-table>
                        {groupe.map((r) => (
                          <LigneResultat
                            key={r.slug}
                            r={r}
                            locale={locale}
                            bilan={bilanTrouve(r)}
                            durees={dureeTrouvee(r)}
                          />
                        ))}
                      </ul>
                    </section>
                  );
                })
              )}
              {/* Un mot ou un ingrédient, mais pas de recette : on peut la demander. */}
              {!totaux.get("recette") && (await ardoise()) && <Appel plat={q} />}
            </div>
          </>
        )}
      </main>
    </>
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

/** Le souci reconnu dans la recherche ; sans lui, la porte vers les douze. */
async function SauverSonPlat({ souci, locale }: { souci?: Souci; locale: Locale }) {
  const t = await getTranslations("Sauver");
  return (
    <Link
      prefetch={false}
      href={
        souci
          ? { pathname: "/sauver/[souci]", params: { souci: souci.adresse[locale] } }
          : "/sauver"
      }
      className={styles.raccourci}
    >
      <Casserole id={souci?.id ?? "attache"} premier />
      <span>
        <strong>{souci ? t("voir", { nom: souci.nom[locale] }) : t("titre")}</strong>
        <small>{souci ? souci.maintenant[locale] : t("raccourci")}</small>
      </span>
    </Link>
  );
}

/** « cilantro » = coriandre : le nom reconnu est dit en clair (planche J3, A2 et A3). */
async function Reconnu({ r, q }: { r: Resultat; q: string }) {
  const t = await getTranslations("Recherche");
  if (r.score < 1) return <p className={styles.meta}>{t("corrige", { titre: r.titre, q })}</p>;
  // De 1 à 2, un mot de la fiche (« japon », « dessert ») : ce n'est pas un autre nom.
  if (!r.nom_trouve || r.score < 2) return null;
  if (sansAccent(r.titre).includes(sansAccent(r.nom_trouve))) return null;
  return <p className={styles.meta}>{t("reconnu", { nom: r.nom_trouve, titre: r.titre })}</p>;
}

async function LigneResultat({
  r,
  locale,
  bilan,
  durees,
}: {
  r: Resultat;
  locale: Locale;
  bilan?: Bilan;
  durees: { minutes: number; attente: number };
}) {
  const t = await getTranslations("Recherche");
  const duree = await ecrireDureeRecette();
  const d = r.donnees;
  const recette = r.genre === "recette";
  const entree = r.genre === "ingredient" ? entreeParSlug(r.slug, locale) : undefined;
  const detail = {
    recette: [String(d.origine ?? "").split(" · ")[0], duree(durees)].filter(Boolean).join(" · "),
    ingredient: r.sous_titre,
    mot: r.sous_titre,
    // « Quinoa (300 g → 300 g) » : la même dose des deux côtés se dit en deux mots.
    remplacement: r.sous_titre.replace(/\((.+) → \1\)$/, `(${t("memeQuantite")})`),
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
        {recette && <Plat petit slug={r.slug} />}
        <span className={styles.ligne}>
          {r.genre === "region" && <Carre region={r.region_id ?? r.slug} />}
          <span className={styles.titre}>
            {r.genre === "remplacement"
              ? t("remplacerTitre", {
                  nom: avecArticle(r.titre, entreeParSlug(r.slug, locale)?.langue ?? "fr"),
                })
              : r.titre}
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
      <Link prefetch={false} href="/recettes" className={styles.raccourci}>
        <span aria-hidden="true">
          <Icone nom="carte" taille={22} />
        </span>
        <span>
          <strong>{t("toutesTitre")}</strong>
          <small>{t("toutesTexte")}</small>
        </span>
      </Link>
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
      <SauverSonPlat locale={locale} />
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

/**
 * « sans gluten », « allergie aux noix » : on ne promet aucune recette « sans », on mène au réglage
 * qui trie toutes les listes, puis aux remplacements que le lexique connaît (CA2.4).
 */
async function Eviter({
  evite,
  locale,
}: {
  evite: NonNullable<ReturnType<typeof aEviter>>;
  locale: Locale;
}) {
  const t = await getTranslations("Recherche");
  const tl = await getTranslations("Lexique");
  const allergene = ALLERGENES.find((a) => a === evite);
  const concerne = (e: Entree) =>
    allergene ? e.allergenes?.contient.includes(allergene) : e[evite as "vegetarien"] === false;
  // Les plus cuisinés d'abord : la sauce soja aide plus de monde que l'asa-fœtida.
  const emplois = new Map<string, number>();
  for (const f of await toutesLesFiches("fr"))
    for (const slug of new Set(f.ingredients.flatMap((g) => g.liste.map(entreeDe))))
      emplois.set(slug, (emplois.get(slug) ?? 0) + 1);
  const remplacables = leLexique("fr")
    .entrees.filter(concerne)
    .sort((x, y) => (emplois.get(y.slug) ?? 0) - (emplois.get(x.slug) ?? 0))
    .flatMap((e) => {
      const connu = remplacementPour(e, evite, (slug) => entreeParSlug(slug, "fr"));
      // `par` vide : le lexique ne connaît pas ce remplaçant, on ne se fie qu'à ce qu'il en dit.
      const r = connu?.par.length
        ? connu
        : e.remplacer.find((x) => ditSans(`${x.texte}. ${x.effet}`, evite));
      if (!r) return [];
      // Choisi dans le texte français, montré dans la langue de la page : même place dans la liste.
      const lu = entreeParSlug(e.slug, locale) ?? e;
      const par = lu.remplacer[e.remplacer.indexOf(r)] ?? r;
      return [{ slug: e.slug, nom: avecArticle(lu.nom, lu.langue), par: par.texte }];
    })
    .slice(0, 8);
  return (
    <div className={page.vide}>
      <div>
        <h2>
          {allergene
            ? t("eviterTitre", { nom: tl(`allergene.${allergene}`).toLowerCase() })
            : t("eviterViande")}
        </h2>
        <p>{t("eviterTexte")}</p>
        <Link prefetch={false} href="/ma-table" className={page.table}>
          {t("eviterBouton")} <span aria-hidden="true">→</span>
        </Link>
        <p className={page.prudence}>{t("eviterPrudence")}</p>
      </div>
      {remplacables.length > 0 && (
        <div>
          <h3>{t("eviterRemplacer")}</h3>
          <ul className={page.liste}>
            {remplacables.map((e) => (
              <li key={e.slug}>
                <Link
                  prefetch={false}
                  href={{
                    pathname: "/lexique/[slug]",
                    params: { slug: e.slug },
                    hash: "remplacer",
                  }}
                  className={styles.resultat}
                >
                  <span className={styles.titre}>{t("remplacerTitre", { nom: e.nom })}</span>
                  <span className={`${styles.sousTitre} ${page.detail}`}>{e.par}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Rien : on le dit, et on propose tout de suite de quoi cuisiner. */
async function AucunResultat({ q, action, locale }: { q: string; action: string; locale: Locale }) {
  const t = await getTranslations("Recherche");
  const duree = await ecrireDureeRecette();
  const mots = [...new Set(q.split(" "))].filter((m) => m.length >= 3);
  const rapides = (await toutesLesFiches(locale))
    .map((f) => ({ ...f, ...dureesDe(f), bilan: bilanDe(f) }))
    .filter(estRapide)
    .sort((a, b) => a.minutes - b.minutes)
    .slice(0, RAPIDES);
  const demandes = await ardoise();
  return (
    <div className={page.vide}>
      <div>
        {demandes ? (
          <Demander q={q} locale={locale} demandes={demandes} />
        ) : (
          <>
            <h2>{t("aucunTitre", { q })}</h2>
            <p>{t("aucunTexte")}</p>
          </>
        )}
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
        <h3>{t("rapides")}</h3>
        <ul className={page.liste} data-liste-table>
          {rapides.map((f) => (
            <li key={f.slug} data-pas-pour={pasPour(f.bilan)}>
              <Link
                prefetch={false}
                href={lienResultat({ genre: "recette", slug: f.slug, region_id: f.region }, locale)}
                className={styles.resultat}
              >
                <Plat petit slug={f.slug} />
                <span className={styles.ligne}>
                  <span className={styles.titre}>{f.titre}</span>
                </span>
                <span className={`${styles.sousTitre} ${page.detail}`}>{duree(f)}</span>
                <PasPourTable bilan={f.bilan} />
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h3>{t("ouRegion")}</h3>
        <Regions locale={locale} libelle={t("regions")} />
        <Link prefetch={false} href="/lexique" className={styles.tout}>
          {t("parcourirLexique")}
        </Link>
      </div>
    </div>
  );
}

/** Pas de recette, mais peut-être déjà une demande à l'ardoise ; sinon, la faire. */
async function Demander({
  q,
  locale,
  demandes,
}: {
  q: string;
  locale: Locale;
  demandes: DemandeAffichee[];
}) {
  const t = await getTranslations("Ardoise");
  const tr = await getTranslations("Recherche");
  const visee = demandeVisee(q, demandes);
  if (visee)
    return (
      <TextesDePage espaces={["Ardoise"]}>
        <DemandeTrouvee q={q} demande={visee} langue={locale} cleSite={cleSiteTurnstile()} />
      </TextesDePage>
    );
  return (
    <>
      <h2>{tr("aucunTitre", { q })}</h2>
      <p>{t("recherche.texte")}</p>
      <Link
        prefetch={false}
        href={{ pathname: "/ardoise", query: { plat: q } }}
        className={demander.go}
      >
        {t("recherche.bouton")}
      </Link>
    </>
  );
}
