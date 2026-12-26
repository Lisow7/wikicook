import "server-only";
import { getLocale, getTranslations } from "next-intl/server";
import type { Locale } from "./routing";

/** « 45 min », « 1 h 40 » : la durée d'une recette, écrite dans la langue de la page ou celle demandée. */
export async function ecrireDuree(langue?: Locale) {
  const locale = langue ?? (await getLocale());
  const t = await getTranslations({ locale, namespace: "Toutes" });
  return (minutes: number) =>
    minutes < 60
      ? t("minutes", { n: minutes })
      : t("heures", { h: Math.floor(minutes / 60), m: minutes % 60 });
}
