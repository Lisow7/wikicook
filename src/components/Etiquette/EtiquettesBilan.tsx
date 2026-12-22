import { getTranslations } from "next-intl/server";
import { REGIMES, type Bilan } from "@/lib/domain/etiquettes";
import { Etiquette } from "./Etiquette";
import styles from "./Etiquette.module.css";
import { Picto } from "./pictos";

/**
 * Régime et allergènes d'une recette ou d'un ingrédient, à placer dans une liste (`styles.liste`).
 * Une étiquette que « ma table » évite devient rouge, et « Pas végan » n'apparaît que pour une table
 * végane (src/styles/table.css). `traces` : montrer aussi les traces possibles.
 */
export async function EtiquettesBilan({ bilan, traces }: { bilan: Bilan; traces?: boolean }) {
  const t = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  return (
    <>
      {bilan.regime && (
        <li>
          <Etiquette genre="regime" picto={<Picto nom="feuille" />}>
            {t(bilan.regime)}
          </Etiquette>
        </li>
      )}
      {REGIMES.filter((r) => bilan.refuse[r].length > 0).map((r) => (
        <li key={r} data-pas-pour={r} className={styles.siEvite}>
          <Etiquette genre="eviter">{t(`refuseCourt.${r}`)}</Etiquette>
        </li>
      ))}
      {bilan.contient.map(({ allergene }) => (
        <li key={allergene} data-pas-pour={allergene}>
          <Etiquette genre="contient" picto={<Picto nom={allergene} />}>
            <span className={styles.lecteur}>{t("contient")} : </span>
            {tl(`allergene.${allergene}`)}
            <span className={styles.lecteurEvite}>, {t("aEviter")}</span>
          </Etiquette>
        </li>
      ))}
      {traces &&
        bilan.traces.map(({ allergene }) => (
          <li key={allergene} data-pas-pour={allergene}>
            <Etiquette genre="traces" picto={<Picto nom={allergene} />}>
              {t("tracesDe", { allergene: tl(`allergene.${allergene}`).toLocaleLowerCase() })}
              <span className={styles.lecteurEvite}>, {t("aEviter")}</span>
            </Etiquette>
          </li>
        ))}
    </>
  );
}
