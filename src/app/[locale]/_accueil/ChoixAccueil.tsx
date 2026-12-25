"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { CHOIX, combien, type Choix, type Comptes } from "@/lib/domain/choix";
import { garderChoix, lire, usePoses } from "./memoire";
import styles from "./ChoixAccueil.module.css";

const ID = "etiquettes-accueil";

/**
 * Étiquettes de l'accueil : cocher montre les recettes déjà dans la page, par CSS seul
 * (`page.module.css`), et ne laisse qu'elles sur le plateau. Le JavaScript n'ajoute que les nombres
 * et la mémoire.
 */
export function ChoixAccueil({
  comptes,
  pictos,
}: {
  comptes: Comptes;
  pictos: Record<Choix, ReactNode>;
}) {
  const t = useTranslations("Accueil");
  const cases = useRef<HTMLFieldSetElement>(null);
  const poses = usePoses();

  const coches = () =>
    [...(cases.current?.querySelectorAll<HTMLInputElement>("input:checked") ?? [])]
      .map((c) => c.value)
      .join(" ");

  // Une étiquette touchée avant que React ne soit prêt : elle est cochée, on la prend en compte.
  useEffect(() => {
    if (!lire("wkChoix") && coches()) garderChoix(coches());
  }, []);

  return (
    <>
      <fieldset ref={cases} id={ID} className={styles.choix}>
        <legend className={etiquette.lecteur}>{t("choisir")}</legend>
        {CHOIX.map((c) => {
          const pose = poses.includes(c);
          const n = combien(comptes, pose ? poses : [...poses, c]);
          return (
            <label key={c} className={etiquette.bouton}>
              <input
                type="checkbox"
                value={c}
                checked={pose}
                disabled={!pose && n === 0}
                onChange={() => garderChoix(coches())}
              />
              <Etiquette genre="pratique" picto={pictos[c]}>
                {t(`choix.${c}`)}
                {!pose && (
                  <>
                    <small aria-hidden="true">{n}</small>
                    <span className={etiquette.lecteur}>({t("recettes", { n })})</span>
                  </>
                )}
              </Etiquette>
            </label>
          );
        })}
      </fieldset>
      <p role="status" className={etiquette.lecteur}>
        {poses.length > 0 && t("recettes", { n: combien(comptes, poses) })}
      </p>
    </>
  );
}

/** « 7 recettes · Tout effacer », au-dessus des recettes choisies. */
export function Trouvees({ comptes }: { comptes: Comptes }) {
  const t = useTranslations("Accueil");
  const poses = usePoses();
  return (
    <div className={styles.trouvees}>
      <h2>{poses.length > 0 && t("recettes", { n: combien(comptes, poses) })}</h2>
      <button
        type="button"
        onClick={() => {
          garderChoix("");
          // Le bouton disparaît : le clavier repart des étiquettes.
          document.querySelector<HTMLInputElement>(`#${ID} input`)?.focus();
        }}
      >
        {t("effacerChoix")}
      </button>
    </div>
  );
}
