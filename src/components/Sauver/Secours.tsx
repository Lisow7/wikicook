import { getTranslations } from "next-intl/server";
import type { Locale } from "@/i18n/routing";
import type { Fiche } from "@/lib/contenu/schema";
import { lesSoucis } from "@/lib/data/soucis";
import { Casserole } from "./Casserole";
import { Gestes } from "./Gestes";
import styles from "./Sauver.module.css";

const FEUILLE = "secours";

/**
 * « Ça tourne mal ? » dans le mode cuisine : d'abord les soucis connus de cette recette, puis les
 * douze autres. Tout est déjà dans la page, donc lisible sans réseau et sans quitter les minuteurs.
 * Les feuilles sont ouvertes par le navigateur (`popover`) : aucun JavaScript.
 */
export async function Secours({ fiche, langue }: { fiche: Fiche; langue: Locale }) {
  const t = await getTranslations("Sauver");
  const fermer = (
    <button
      type="button"
      popoverTarget={FEUILLE}
      popoverTargetAction="hide"
      className={styles.fermer}
      aria-label={t("fermer")}
    >
      ×
    </button>
  );
  return (
    <>
      <button type="button" popoverTarget={FEUILLE} className={styles.ouvrir}>
        <Casserole id="attache" premier />
        {t("tourneMal")}
      </button>
      <div
        id={FEUILLE}
        popover="auto"
        role="dialog"
        aria-label={t("tourneMal")}
        className={styles.feuille}
      >
        {fermer}
        {fiche.si_ca_rate.length > 0 && (
          <>
            <h2>{t("avec")}</h2>
            <dl className={styles.connus} lang={fiche.langue}>
              {fiche.si_ca_rate.map((c) => (
                <div key={c.probleme}>
                  <dt>{c.probleme}</dt>
                  <dd>{c.solution}</dd>
                </div>
              ))}
            </dl>
          </>
        )}
        <h2>{fiche.si_ca_rate.length > 0 ? t("autre") : t("cloche")}</h2>
        <ul className={styles.soucis}>
          {lesSoucis().map((s) => (
            <li key={s.id}>
              <button type="button" popoverTarget={`souci-${s.id}`}>
                <Casserole id={s.id} />
                {s.nom[langue]}
              </button>
              <div
                id={`souci-${s.id}`}
                popover="auto"
                role="dialog"
                aria-labelledby={`titre-${s.id}`}
                className={styles.feuille}
              >
                <button
                  type="button"
                  popoverTarget={`souci-${s.id}`}
                  popoverTargetAction="hide"
                  className={styles.retour}
                >
                  <span aria-hidden="true">←</span> {t("autre")}
                </button>
                {fermer}
                <div className={styles.tete}>
                  <h2 id={`titre-${s.id}`}>{s.nom[langue]}</h2>
                  <Casserole id={s.id} />
                </div>
                <Gestes souci={s} langue={langue} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
