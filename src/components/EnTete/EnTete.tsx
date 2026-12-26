import type { ComponentProps, CSSProperties } from "react";
import { useTranslations } from "next-intl";
import { NOM_DU_SITE } from "@/config/site";
import { Icone } from "@/components/Navigation/icones";
import { LiensCompte } from "@/components/Navigation/LiensCompte";
import { Navigation } from "@/components/Navigation/Navigation";
import { Link } from "@/i18n/navigation";
import styles from "./EnTete.module.css";

type Props = ComponentProps<typeof Navigation> & {
  /** La page au-dessus : sur téléphone, un lien « ‹ Asie du Sud » remplace la marque. */
  retour?: { href: ComponentProps<typeof Link>["href"]; nom: string };
};

/**
 * En-tête des pages publiques. Sur téléphone (planche F16) : la marque et le compte sur les pages
 * principales, le retour à la page au-dessus ailleurs ; la navigation est en bas de l'écran.
 * Dès 600 px, le rail ou la barre prennent sa place (planche F12).
 * `bande` : couleur du filet du bas (celle de la région d'une fiche).
 */
export function EnTete({ retour, ...props }: Props) {
  const { bande } = props;
  const t = useTranslations("Navigation");
  return (
    <>
      <Navigation {...props} />
      <header
        className={styles.telephone}
        style={bande ? ({ "--couleur-bande": bande } as CSSProperties) : undefined}
      >
        {retour ? (
          <Link prefetch={false} href={retour.href} className={styles.retour}>
            <Icone nom="retour" />
            <span className={styles.lecteur}>{t("retour")} </span>
            {retour.nom}
          </Link>
        ) : (
          <>
            <Link prefetch={false} href="/" className={styles.marque} aria-label={t("marque")}>
              {NOM_DU_SITE}
              <span aria-hidden="true">.</span>
            </Link>
            <Link
              prefetch={false}
              href="/aide"
              className={styles.aide}
              aria-current={props.actif === "aide" ? "page" : undefined}
            >
              {t("aide")}
            </Link>
            <LiensCompte />
          </>
        )}
      </header>
    </>
  );
}
