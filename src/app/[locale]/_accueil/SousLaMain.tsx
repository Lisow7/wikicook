"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Plat } from "@/components/Plat/Plat";
import styles from "./SousLaMain.module.css";

/**
 * « Qu'avez-vous sous la main ? » : huit ingrédients à toucher, et tout de suite les recettes qui ont
 * tout ça. Un vrai formulaire : sans JavaScript, le bouton mène quand même à « Avec ce que j'ai »,
 * qui montre aussi les recettes proches.
 */
export function SousLaMain({
  action,
  ingredients,
  recettes,
}: {
  action: string;
  ingredients: readonly { slug: string; nom: string }[];
  recettes: readonly { slug: string; avec: readonly string[] }[];
}) {
  const t = useTranslations("Accueil");
  const [choisis, setChoisis] = useState<string[]>([]);
  const trouvees = recettes.filter((r) => choisis.every((i) => r.avec.includes(i)));
  const n = trouvees.length;
  const noms = ingredients.filter((i) => choisis.includes(i.slug)).map((i) => i.nom.toLowerCase());

  return (
    <form
      action={action}
      className={styles.main}
      // Lu dans la page : un aliment touché avant que React ne soit prêt compte aussi.
      onChange={(e) => setChoisis(new FormData(e.currentTarget).getAll("i").map(String))}
    >
      <fieldset aria-labelledby="sous-la-main">
        {ingredients.map(({ slug, nom }) => (
          <label key={slug}>
            <input type="checkbox" name="i" value={slug} />
            <Plat slug={`ingredients/${slug}`} />
            {nom}
          </label>
        ))}
      </fieldset>
      <div className={styles.reponse}>
        {choisis.length > 0 && n > 0 && (
          <span className={styles.pile}>
            {trouvees.slice(0, 3).map((r) => (
              <Plat key={r.slug} slug={r.slug} petit />
            ))}
          </span>
        )}
        <p role="status">
          {choisis.length === 0 ? (
            t("mainVide")
          ) : (
            <>
              <strong>{n ? t("recettes", { n }) : t("mainRien")}</strong>
              {n ? t("mainAvec", { liste: noms.join(", ") }) : t("mainProches")}
            </>
          )}
        </p>
        <button type="submit" data-pret={choisis.length > 0 || undefined}>
          {t("mainVoir")}
        </button>
      </div>
    </form>
  );
}
