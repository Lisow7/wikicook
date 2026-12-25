import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { Souci } from "@/lib/contenu/soucis";
import styles from "./Sauver.module.css";

/** Quoi faire, du plus pressé au moins pressé : on lit la première ligne la casserole à la main. */
export async function Gestes({ souci, langue }: { souci: Souci; langue: Locale }) {
  const t = await getTranslations("Sauver");
  return (
    <>
      <dl className={styles.gestes}>
        <div data-premier>
          <dt>{t("maintenant")}</dt>
          <dd>{souci.maintenant[langue]}</dd>
        </div>
        <div>
          <dt>{t("sinon")}</dt>
          <dd>{souci.sinon[langue]}</dd>
        </div>
        <div>
          <dt>{t("ensuite")}</dt>
          <dd>{souci.ensuite[langue]}</dd>
        </div>
      </dl>
      {souci.a_savoir && (
        <p className={styles.savoir}>
          <strong>{t("aSavoir")}</strong> {souci.a_savoir[langue]}
        </p>
      )}
      <p className={styles.allergie}>{t("allergie")}</p>
    </>
  );
}
