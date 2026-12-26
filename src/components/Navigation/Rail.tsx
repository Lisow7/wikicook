import type { ComponentProps } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Icone, type NomIcone } from "./icones";
import { LiensCompte } from "./LiensCompte";
import type { Rubrique } from "./Navigation";
import styles from "./Navigation.module.css";

type Adresse = ComponentProps<typeof Link>["href"];

/**
 * Le menu en bas du téléphone, en rail à gauche de 600 à 1 199 px. À part de `Navigation` : la page
 * introuvable le montre aussi, sans la recherche de la barre, qui pèserait sur toutes les pages.
 */
export function Rail({
  actif,
  cuisiner,
  tache = false,
  regions = false,
}: {
  actif?: Rubrique;
  cuisiner?: Adresse;
  tache?: boolean;
  /** Le menu « menu-regions » est dans la page. */
  regions?: boolean;
}) {
  const t = useTranslations("Navigation");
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
    <nav aria-label={t("principale")} className={styles.rail} data-tache={tache || undefined}>
      <Link prefetch={false} href="/" className={styles.assiette} aria-label={t("marque")}>
        <span aria-hidden="true">w</span>
      </Link>
      {rail("accueil", "/", "accueil", t("accueil"))}
      {rail("chercher", "/recherche", "chercher", t("chercher"))}
      {regions && (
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
      )}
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
  );
}
