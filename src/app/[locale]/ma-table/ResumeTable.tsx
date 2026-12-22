"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { lireAEviter, type AEviter } from "@/lib/appareil/eviter";
import { lirePersonnes } from "@/lib/appareil/table";
import type { Allergene } from "@/lib/domain/etiquettes";

/** « 4 pers. · végétarien · évite gluten », lu sur l'appareil (réglages et carnet). */
export function ResumeTable({
  noms,
  regimes,
}: {
  noms: Record<Allergene, string>;
  regimes: Record<NonNullable<AEviter["regime"]>, string>;
}) {
  const t = useTranslations("Reglages");
  const [resume, setResume] = useState<string | null>(null);

  useEffect(() => {
    void lirePersonnes().then((n) => {
      const { regime, allergenes } = lireAEviter(Object.keys(noms) as Allergene[]);
      const parties = [
        n ? t("resumePersonnes", { n }) : null,
        regime ? regimes[regime].toLocaleLowerCase() : null,
        allergenes.length > 2
          ? t("resumeEviteN", { n: allergenes.length })
          : allergenes.length > 0
            ? t("resumeEvite", {
                liste: allergenes.map((a) => noms[a].toLocaleLowerCase()).join(", "),
              })
            : null,
      ].filter(Boolean);
      if (parties.length) setResume(parties.join(" · "));
    });
  }, [noms, regimes, t]);

  return <>{resume ?? t("maTableAide")}</>;
}
