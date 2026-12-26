import "server-only";
import { getLocale, getTranslations } from "next-intl/server";
import { arrondirAttente, attenteLongue } from "@/lib/domain/choix";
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

/**
 * La même durée partout où une recette est citée : « 45 min », ou « 45 min + repos » quand il faut
 * aussi attendre (marinade, trempage, repos au frais). Sans ce mot, des falafels à tremper douze
 * heures passaient pour un dîner de 45 min.
 */
export async function ecrireDureeRecette(langue?: Locale) {
  const locale = langue ?? (await getLocale());
  const t = await getTranslations({ locale, namespace: "Toutes" });
  const duree = await ecrireDuree(langue);
  return (d: { minutes: number; attente: number }) =>
    attenteLongue(d) ? `${duree(d.minutes)} ${t("repos")}` : duree(d.minutes);
}

/** Sur la fiche, l'attente se dit en entier : « + 12 h de repos ». Rien si l'on enchaîne. */
export async function ecrireRepos() {
  const t = await getTranslations("Toutes");
  const duree = await ecrireDuree();
  return (d: { minutes: number; attente: number }) => {
    if (!attenteLongue(d)) return null;
    const a = arrondirAttente(d.attente);
    return t("reposDe", { duree: a.jours ? t("jours", { n: a.jours }) : duree(a.minutes) });
  };
}
