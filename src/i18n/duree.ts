import "server-only";
import { getTranslations } from "next-intl/server";

/** « 45 min », « 1 h 40 » : la durée d'une recette, écrite dans la langue de la page. */
export async function ecrireDuree() {
  const t = await getTranslations("Toutes");
  return (minutes: number) =>
    minutes < 60
      ? t("minutes", { n: minutes })
      : t("heures", { h: Math.floor(minutes / 60), m: minutes % 60 });
}
