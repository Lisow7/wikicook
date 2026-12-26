import { getLocale, getTranslations } from "next-intl/server";
import { Icone } from "@/components/Navigation/icones";
import { Link } from "@/i18n/navigation";
import { estPageSimple } from "@/i18n/pages";
import { etatDuSite } from "@/lib/data/site";
import styles from "./Bandeau.module.css";
import { Fermer } from "./Fermer";

/**
 * L'annonce en haut du site (planche « Garder la main »). Fermée, elle ne revient pas sur l'appareil :
 * le script du <head> pose sa clé sur <html> avant l'affichage, et la règle ci-dessous la cache.
 */
export async function Bandeau() {
  const { annonce } = await etatDuSite();
  if (!annonce) return null;
  const t = await getTranslations("Navigation");
  const { cle, lien } = annonce;
  return (
    <aside className={styles.bandeau} aria-label={t("annonce")} data-bandeau>
      {/* `cle` est un nombre (src/lib/data/site.ts). */}
      <style>{`html[data-annonce="${cle}"] [data-bandeau]{display:none}`}</style>
      <p>
        {annonce[(await getLocale()) === "en" ? "en" : "fr"]}{" "}
        {lien && estPageSimple(lien) ? (
          <Link prefetch={false} href={lien}>
            {t("lireAnnonce")}
          </Link>
        ) : null}
      </p>
      <Fermer cle={cle} fin={annonce.fin} libelle={t("fermerAnnonce")}>
        <Icone nom="croix" />
      </Fermer>
    </aside>
  );
}
