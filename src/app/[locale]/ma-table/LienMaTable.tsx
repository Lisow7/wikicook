import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ALLERGENES } from "@/lib/contenu/lexique";
import type { Allergene } from "@/lib/domain/etiquettes";
import reglages from "../reglages/reglages.module.css";
import { ResumeTable } from "./ResumeTable";

/** Ligne « Ma table » et son résumé, dans les réglages et le carnet. */
export async function LienMaTable({ icone }: { icone?: ReactNode }) {
  const t = await getTranslations("MaTable");
  const tl = await getTranslations("Lexique");
  return (
    <Link prefetch={false} href="/ma-table" className={reglages.lien}>
      <span className={reglages.avecIcone}>
        {icone}
        {t("titre")}
      </span>
      <span className={reglages.valeur}>
        <ResumeTable
          noms={
            Object.fromEntries(ALLERGENES.map((a) => [a, tl(`allergene.${a}`)])) as Record<
              Allergene,
              string
            >
          }
          regimes={{ vegetarien: t("regimes.vegetarien"), vegan: t("regimes.vegan") }}
        />
        {!icone && <span aria-hidden="true"> ›</span>}
      </span>
    </Link>
  );
}
