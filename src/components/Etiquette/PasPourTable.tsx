import { getTranslations } from "next-intl/server";
import { REGIMES, type Bilan } from "@/lib/domain/etiquettes";
import { Etiquette } from "./Etiquette";
import styles from "./Etiquette.module.css";
import { Picto } from "./pictos";

/**
 * Étiquettes rouges d'une recette dans une liste : cachées, sauf pour la table qui les évite. La
 * ligne de la liste porte `data-pas-pour={pasPour(bilan)}` et la liste `data-liste-table`.
 * `discret` : en rouge, mais sans fond, là où les recettes sont serrées (accueil).
 */
export async function PasPourTable({ bilan, discret }: { bilan: Bilan; discret?: boolean }) {
  const t = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  const regimes = REGIMES.filter((r) => bilan.refuse[r].length > 0);
  if (!bilan.contient.length && !regimes.length) return null;
  return (
    <span className={styles.pasPour} data-discret={discret || undefined}>
      <span className={styles.lecteur}>{t("pasPour")} : </span>
      <span>
        {bilan.contient.map(({ allergene }) => (
          <span key={allergene} data-pas-pour={allergene}>
            <Etiquette genre="eviter" picto={<Picto nom={allergene} taille={18} />}>
              {tl(`allergene.${allergene}`)}
            </Etiquette>
          </span>
        ))}
        {regimes.map((r) => (
          <span key={r} data-pas-pour={r}>
            <Etiquette genre="eviter">{t(`refuseCourt.${r}`)}</Etiquette>
          </span>
        ))}
      </span>
    </span>
  );
}
