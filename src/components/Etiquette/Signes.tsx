import { getTranslations } from "next-intl/server";
import { REGIMES, type Bilan } from "@/lib/domain/etiquettes";
import etiquette from "./Etiquette.module.css";
import { Picto } from "./pictos";
import styles from "./Signes.module.css";

/**
 * Les allergènes au bout d'une ligne de liste (planche F16, C2 et C4) : le dessin seul, gris pour des
 * traces possibles. Quand « ma table » en évite un, son nom s'écrit en rouge.
 * `dessous` : la ligne porte déjà l'étiquette rouge (`PasPourTable`), le dessin s'efface devant elle.
 */
export async function Signes({ bilan, dessous }: { bilan: Bilan; dessous?: boolean }) {
  const t = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  const signes = [
    ...bilan.contient.map(({ allergene }) => ({ allergene, genre: "contient" })),
    ...(dessous ? [] : bilan.traces.map(({ allergene }) => ({ allergene, genre: "traces" }))),
  ];
  const regimes = dessous ? [] : REGIMES.filter((r) => bilan.refuse[r].length > 0);
  if (!signes.length && !regimes.length) return null;
  return (
    <span className={styles.signes} data-dessous={dessous}>
      {signes.map(({ allergene, genre }) => {
        const nom = tl(`allergene.${allergene}`);
        const lu =
          genre === "traces"
            ? t("tracesDe", { allergene: nom.toLocaleLowerCase() })
            : t("contientListe", { liste: nom.toLocaleLowerCase() });
        return (
          <span key={allergene} data-pas-pour={allergene} data-genre={genre} title={lu}>
            <Picto nom={allergene} taille={22} />
            <span className={etiquette.lecteur}>{lu}</span>
            {!dessous && (
              <span aria-hidden="true" className={etiquette.siEvite}>
                {genre === "traces" ? lu : nom}
              </span>
            )}
          </span>
        );
      })}
      {regimes.map((r) => (
        <span key={r} data-pas-pour={r}>
          <span className={etiquette.siEvite}>{t(`refuseCourt.${r}`)}</span>
        </span>
      ))}
    </span>
  );
}
