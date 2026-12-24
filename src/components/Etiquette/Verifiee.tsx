import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Etiquette } from "./Etiquette";
import etiquette from "./Etiquette.module.css";
import { Picto } from "./pictos";
import styles from "./Verifiee.module.css";

/**
 * « Vérifiée » (planche « À faire ») : la fiche a été relue en entier. Toucher l'étiquette dit ce qui
 * a été contrôlé, et depuis quand. Une fiche seulement en ligne n'a aucune marque. Un `<details>` :
 * pas de JavaScript, ouvert au clavier comme au doigt.
 */
export function Verifiee({ le }: { le?: string }) {
  const t = useTranslations("Verifiee");
  const date = new Intl.DateTimeFormat(useLocale(), { dateStyle: "long", timeZone: "UTC" });
  return (
    <details className={styles.verifiee}>
      <summary className={etiquette.bouton}>
        <Etiquette genre="verifiee" picto={<Picto nom="coche" />}>
          {t("titre")}
        </Etiquette>
      </summary>
      <div>
        <p>
          <strong>{le ? t("relueLe", { date: date.format(new Date(le)) }) : t("relue")}</strong>
        </p>
        <p>{t("texte")}</p>
        <Link prefetch={false} href="/comment-on-verifie">
          {t("comment")}
        </Link>
      </div>
    </details>
  );
}
