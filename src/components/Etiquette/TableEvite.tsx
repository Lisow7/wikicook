import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { pasPour, REGIMES, type Bilan } from "@/lib/domain/etiquettes";
import { Etiquette } from "./Etiquette";
import styles from "./Etiquette.module.css";
import { Picto } from "./pictos";

/**
 * Ce que « ma table » évite, à côté des filtres d'une liste (planche F16, C4) : mène au réglage. Les
 * 16 cas sont dans la page, `table.css` montre ceux de cette table : rien n'est envoyé.
 */
export async function TableEvite() {
  const t = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  return (
    <Link
      prefetch={false}
      href="/ma-table"
      data-pas-pour={[...ALLERGENES, ...REGIMES].join(" ")}
      className={styles.siEvite}
    >
      <span className={styles.lecteur}>{t("maTable")} : </span>
      <span className={styles.tableEvite}>
        {ALLERGENES.map((a) => (
          <span key={a} data-pas-pour={a} className={styles.siEvite}>
            <Etiquette genre="eviter" picto={<Picto nom={a} />}>
              {tl(`allergene.${a}`)}
            </Etiquette>
          </span>
        ))}
        {REGIMES.map((r) => (
          <span key={r} data-pas-pour={r} className={styles.siEvite}>
            <Etiquette genre="eviter">{t(`refuseCourt.${r}`)}</Etiquette>
          </span>
        ))}
      </span>
    </Link>
  );
}

/**
 * « Pas pour votre table », avant les recettes descendues en bas d'une liste `data-liste-table`.
 * À mettre en premier : `table.css` lui donne le même rang qu'à elles. Muet pour les lecteurs
 * d'écran, à qui chaque recette évitée dit déjà pourquoi.
 */
export async function LimiteTable({ bilans }: { bilans: readonly (Bilan | undefined)[] }) {
  const t = await getTranslations("Etiquettes");
  const mots = new Set(bilans.flatMap((b) => (b ? pasPour(b).split(" ").filter(Boolean) : [])));
  if (!mots.size) return null;
  return (
    <li aria-hidden="true" data-pas-pour={[...mots].join(" ")} className={styles.limite}>
      {t("pasPour")}
    </li>
  );
}
