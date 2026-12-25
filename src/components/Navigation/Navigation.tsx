import type { ComponentProps, CSSProperties } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { NOM_DU_SITE } from "@/config/site";
import { getPathname, Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { REGIONS } from "@/lib/contenu/regions";
import { toutesLesFiches } from "@/lib/data/recettes";
import { ChampRecherche } from "@/components/Recherche/ChampRecherche";
import { Icone, type NomIcone } from "./icones";
import { LiensCompte } from "./LiensCompte";
import styles from "./Navigation.module.css";

export type Rubrique =
  "accueil" | "chercher" | "recettes" | "regions" | "avec" | "lexique" | "carnet";
type Adresse = ComponentProps<typeof Link>["href"];

/**
 * Navigation du site : un menu en bas sur téléphone (planche F16, D1), le même en rail à gauche de
 * 600 à 1 199 px, une barre en haut dès 1 200 px (planche F12, A2 à A5).
 * Le menu « Régions » est un `popover` du navigateur : Échap et clic à côté le ferment sans
 * JavaScript. Seule la recherche de la barre en utilise, et charge ses suggestions à la demande.
 */
export async function Navigation({
  actif,
  bande,
  cuisiner,
  q = "",
  tache = false,
}: {
  actif?: Rubrique;
  /** Couleur de la région, sinon les 8 couleurs. */
  bande?: string;
  /** Sur une fiche, le bouton safran ouvre le mode cuisine. */
  cuisiner?: Adresse;
  /** Recherche en cours, reprise dans le champ de la barre. */
  q?: string;
  /** Formulaire (signaler, modifier) : pas de menu en bas du téléphone, une croix ferme la page. */
  tache?: boolean;
}) {
  const locale = (await getLocale()) as Locale;
  const t = await getTranslations("Navigation");
  const tr = await getTranslations("Recherche");
  const fiches = await toutesLesFiches(locale);
  const courant = (r: Rubrique) => (actif === r ? ("page" as const) : undefined);

  const rail = (rubrique: Rubrique, href: Adresse, icone: NomIcone, nom: string) => (
    <Link
      prefetch={false}
      href={href}
      className={styles.entree}
      aria-current={courant(rubrique)}
      // « Toutes les recettes » n'a pas d'entrée ici : on y arrive par « Chercher ».
      data-actif={(rubrique === "chercher" && actif === "recettes") || undefined}
      aria-label={rubrique === "carnet" ? t("monCarnet") : undefined}
    >
      <span className={styles.icone}>
        <Icone nom={icone} />
        {rubrique === "carnet" && <span className={styles.pastille} aria-hidden="true" />}
      </span>
      <span className={styles.nom}>{nom}</span>
    </Link>
  );

  return (
    <>
      <a href="#contenu" className={styles.passer}>
        {t("passer")}
      </a>

      <nav aria-label={t("principale")} className={styles.rail} data-tache={tache || undefined}>
        <Link prefetch={false} href="/" className={styles.assiette} aria-label={t("marque")}>
          <span aria-hidden="true">w</span>
        </Link>
        {rail("accueil", "/", "accueil", t("accueil"))}
        {rail("chercher", "/recherche", "chercher", t("chercher"))}
        <button
          type="button"
          className={`${styles.entree} ${styles.regions}`}
          popoverTarget="menu-regions"
          data-actif={actif === "regions" || undefined}
        >
          <span className={styles.icone}>
            <Icone nom="regions" />
          </span>
          <span className={styles.nom}>{t("regions")}</span>
        </button>
        {rail("lexique", "/lexique", "lexique", t("lexique"))}
        {rail("carnet", "/carnet", "carnet", t("carnet"))}
        <LiensCompte rail={{ entree: styles.entree!, icone: styles.icone!, nom: styles.nom! }} />
        <Link
          prefetch={false}
          href={cuisiner ?? "/avec-ce-que-j-ai"}
          className={styles.action}
          aria-current={cuisiner ? undefined : courant("avec")}
        >
          <span>
            <Icone nom={cuisiner ? "marmite" : "panier"} taille={26} />
          </span>
          <span className={styles.nom}>{cuisiner ? t("cuisiner") : t("avec")}</span>
        </Link>
      </nav>

      <nav aria-label={t("principale")} className={styles.barre}>
        <div className={styles.ligne}>
          <Link prefetch={false} href="/" className={styles.marque} aria-label={t("marque")}>
            {NOM_DU_SITE}
            <span aria-hidden="true">.</span>
          </Link>
          <Link
            prefetch={false}
            href="/recettes"
            className={styles.lien}
            aria-current={courant("recettes")}
          >
            {t("recettes")}
          </Link>
          <button
            type="button"
            className={styles.lien}
            popoverTarget="menu-regions"
            data-actif={actif === "regions" || undefined}
          >
            {t("regions")}
            <Icone nom="chevron" taille={16} />
          </button>
          <Link
            prefetch={false}
            href="/avec-ce-que-j-ai"
            className={styles.lien}
            aria-current={courant("avec")}
          >
            {t("avec")}
          </Link>
          <Link
            prefetch={false}
            href="/lexique"
            className={styles.lien}
            aria-current={courant("lexique")}
          >
            {t("lexique")}
          </Link>
          <ChampRecherche
            action={getPathname({ locale, href: "/recherche" })}
            valeurInitiale={q}
            autoFocus={actif === "chercher" && !q}
            libelle={tr("libelle")}
            indication={tr("indication")}
            effacer={tr("effacer")}
            classes={{ zone: styles.recherche, panneau: styles.panneau }}
          />
          <Link
            prefetch={false}
            href="/carnet"
            className={styles.lien}
            aria-current={courant("carnet")}
          >
            {t("monCarnet")}
            <span className={styles.pastille} aria-hidden="true" />
          </Link>
          <LiensCompte />
        </div>
        <div
          className={styles.bande}
          aria-hidden="true"
          style={bande ? ({ background: bande } as CSSProperties) : undefined}
        >
          {!bande &&
            REGIONS.map((r) => <span key={r.id} style={{ background: `var(--region-${r.id})` }} />)}
        </div>
      </nav>

      <nav id="menu-regions" popover="auto" aria-label={t("regions")} className={styles.menu}>
        <ul>
          {REGIONS.map((r) => (
            <li key={r.id}>
              <Link
                prefetch={false}
                href={{ pathname: "/recettes/[region]", params: { region: r[locale].slug } }}
              >
                <span aria-hidden="true" style={{ background: `var(--region-${r.id})` }} />
                {r[locale].nom}
                <small>{t("fiches", { n: fiches.filter((f) => f.region === r.id).length })}</small>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <span id="contenu" tabIndex={-1} />
    </>
  );
}
