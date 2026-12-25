import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import styles from "./Demander.module.css";

/** « Votre plat n'y est pas ? » : mène à l'ardoise, feuille ouverte. */
export async function Appel({ plat = "" }: { plat?: string }) {
  const t = await getTranslations("Ardoise");
  return (
    <section aria-labelledby="appel" className={styles.appel}>
      <div>
        <h2 id="appel">{t("appelTitre")}</h2>
        <p>{t("appelTexte")}</p>
      </div>
      <Link
        prefetch={false}
        href={{ pathname: "/ardoise", query: { plat } }}
        className={styles.plein}
      >
        {t("appelBouton")}
      </Link>
    </section>
  );
}
