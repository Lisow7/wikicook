"use client";

import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { CHOIX, combien, lireChoix, type Choix, type Comptes } from "@/lib/domain/choix";
import styles from "./page.module.css";

/**
 * Le choix vit dans l'entrée d'historique de l'accueil : il est encore là en revenant d'une recette,
 * et il ne passe jamais par une adresse, donc jamais par le serveur (un régime en dit long).
 */
const CLE = "wkChoix";
const CHANGE = "wk-choix";

const lire = () =>
  ((window.history.state as Record<string, unknown> | null)?.[CLE] ?? "") as string;

function garder(choix: string) {
  window.history.replaceState({ ...window.history.state, [CLE]: choix }, "");
  window.dispatchEvent(new Event(CHANGE));
}

function ecouter(prevenir: () => void) {
  // « Accueil » touché depuis l'accueil : nouvelle entrée d'historique, donc retour aux régions.
  const { navigation } = window as { navigation?: EventTarget };
  window.addEventListener(CHANGE, prevenir);
  navigation?.addEventListener("currententrychange", prevenir);
  return () => {
    window.removeEventListener(CHANGE, prevenir);
    navigation?.removeEventListener("currententrychange", prevenir);
  };
}

/**
 * Étiquettes de l'accueil : cocher filtre les recettes déjà dans la page, par CSS seul
 * (`page.module.css`). Le JavaScript n'ajoute que les nombres, « Voir les régions » et la mémoire.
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
  const poses = lireChoix(useSyncExternalStore(ecouter, lire, () => ""));
  const trouvees = poses.length > 0 && t("recettes", { n: combien(comptes, poses) });

  const coches = () =>
    [...(cases.current?.querySelectorAll<HTMLInputElement>("input:checked") ?? [])]
      .map((c) => c.value)
      .join(" ");

  // Une étiquette touchée avant que React ne soit prêt : elle est cochée, on la prend en compte.
  useEffect(() => {
    if (!lire() && coches()) garder(coches());
  }, []);

  return (
    <>
      <fieldset ref={cases} className={styles.choix}>
        <legend className={styles.lecteur}>{t("choisir")}</legend>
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
                onChange={() => garder(coches())}
              />
              <Etiquette genre="pratique" picto={pictos[c]}>
                {t(`choix.${c}`)}
                {!pose && (
                  <>
                    <small aria-hidden="true">{n}</small>
                    <span className={styles.lecteur}>({t("recettes", { n })})</span>
                  </>
                )}
              </Etiquette>
            </label>
          );
        })}
      </fieldset>
      <p role="status" className={styles.lecteur}>
        {trouvees}
      </p>
      <div className={styles.trouvees}>
        <h2>{trouvees}</h2>
        <button
          type="button"
          onClick={() => {
            garder("");
            // Le bouton disparaît : le clavier repart des étiquettes.
            cases.current?.querySelector("input")?.focus();
          }}
        >
          {t("voirRegions")}
        </button>
      </div>
    </>
  );
}
