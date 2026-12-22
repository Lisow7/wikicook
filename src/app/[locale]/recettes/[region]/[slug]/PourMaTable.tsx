import { getTranslations } from "next-intl/server";
import { Picto } from "@/components/Etiquette/pictos";
import { Link } from "@/i18n/navigation";
import { ALLERGENES } from "@/lib/contenu/lexique";
import type { Fiche } from "@/lib/contenu/schema";
import { pasPour, REGIMES, type Allergene, type Bilan, type Regime } from "@/lib/domain/etiquettes";
import { QueFaire } from "./Etiquettes";
import styles from "./Etiquettes.module.css";

/**
 * « Pas pour votre table » et « À vérifier pour votre table » (planche F16, B3). Tous les cas de la
 * fiche sont dans la page ; `styles/table.css` montre ceux que la table évite, sur l'appareil.
 */
export async function PourMaTable({ fiche, bilan }: { fiche: Fiche; bilan: Bilan }) {
  const t = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  const nomDe = new Map(fiche.ingredients.flatMap((g) => g.liste.map((i) => [i.id, i.nom])));
  const noms = (ids: string[]) => [...new Set(ids.map((id) => nomDe.get(id) ?? id))].join(", ");

  const non: { cle: Allergene | Regime; texte: string; ids: string[] }[] = [
    ...bilan.contient.map((a) => ({
      cle: a.allergene,
      texte: t("dans", { allergene: tl(`allergene.${a.allergene}`), liste: noms(a.contient) }),
      ids: [...a.contient, ...a.traces],
    })),
    ...REGIMES.filter((r) => bilan.refuse[r].length > 0).map((r) => ({
      cle: r,
      texte: t(`refuse.${r}`, { liste: noms(bilan.refuse[r]) }),
      ids: bilan.refuse[r],
    })),
  ];
  const certains = new Set<string>(non.map((x) => x.cle));
  // Un ingrédient hors lexique peut contenir n'importe lequel des allergènes, ou de la viande.
  const inconnus = bilan.inconnus.length
    ? [...ALLERGENES, ...REGIMES].filter((x) => !certains.has(x))
    : [];
  const peutEtre = [...bilan.traces.map((a) => a.allergene), ...inconnus].join(" ");

  return (
    <>
      {non.length > 0 && (
        <section className={styles.table} data-pas-pour={pasPour(bilan)} aria-label={t("pasPour")}>
          <div>
            <h2>
              <Picto nom="alerte" taille={22} />
              {t("pasPour")}
            </h2>
            <Link prefetch={false} href="/ma-table">
              {t("maTable")}
            </Link>
          </div>
          <ul>
            {non.map((x) => (
              <li key={x.cle} data-pas-pour={x.cle}>
                <div>
                  <span>{x.texte}</span>
                  <QueFaire cle={x.cle} ids={x.ids}>
                    {t("queFaire")}
                  </QueFaire>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
      {peutEtre && (
        <section
          className={styles.table}
          data-genre="traces"
          data-pas-pour={peutEtre}
          aria-label={t("aVerifier")}
        >
          <h2>{t("aVerifier")}</h2>
          <ul>
            {bilan.traces.map((a) => (
              <li key={a.allergene} data-pas-pour={a.allergene}>
                {t("tracesTable", {
                  allergene: tl(`allergene.${a.allergene}`),
                  liste: noms(a.traces),
                })}
              </li>
            ))}
            {inconnus.length > 0 && (
              <li data-pas-pour={inconnus.join(" ")}>
                {t("inconnusTable", { liste: noms(bilan.inconnus) })}
              </li>
            )}
          </ul>
        </section>
      )}
    </>
  );
}
