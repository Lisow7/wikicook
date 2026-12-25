"use client";

import Link from "next/link";
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { Plat } from "@/components/Plat/Plat";
import { CHOIX, combien, type Choix, type Comptes } from "@/lib/domain/choix";
import { garderChoix, lire, usePoses } from "./memoire";
import type { PlatDuPlateau } from "./Plateau";
import styles from "./ChoixAccueil.module.css";

const ID = "etiquettes-accueil";

/**
 * Étiquettes de l'accueil : cocher montre sous le plateau les recettes qui répondent à tous les
 * choix (`Trouvees`), et ne laisse qu'elles à y tourner.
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

/**
 * « 7 recettes · Tout effacer », puis ces recettes. Elles n'entrent dans la page qu'une fois une
 * étiquette cochée : avec 100 recettes, l'accueil pèserait sinon quatre fois plus lourd.
 */
export function Trouvees({
  plats,
  comptes,
  raisons,
}: {
  plats: readonly PlatDuPlateau[];
  comptes: Comptes;
  /** L'étiquette rouge de chaque allergène et de chaque régime. */
  raisons: Record<string, ReactNode>;
}) {
  const t = useTranslations("Accueil");
  const poses = usePoses();
  const trouvees = poses.length
    ? plats.filter((p) => poses.every((c) => p.choix.split(" ").includes(c)))
    : [];
  return (
    <>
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
      <ul data-liste-table>
        {trouvees.map((p) => (
          <li
            key={p.slug}
            data-pas-pour={p.pasPour}
            data-choix={p.choix}
            style={{ "--minutes": p.minutes } as CSSProperties}
          >
            <Link href={p.href} prefetch={false}>
              <Plat petit slug={p.slug} />
              <span>
                {p.titre}
                <small>{p.lieu}</small>
                {p.pasPour && (
                  <span className={etiquette.pasPour} data-discret>
                    <span className={etiquette.lecteur}>{t("pasPourTable")} : </span>
                    <span>
                      {p.pasPour.split(" ").map((mot) => (
                        <span key={mot} data-pas-pour={mot}>
                          {raisons[mot]}
                        </span>
                      ))}
                    </span>
                  </span>
                )}
              </span>
              <small data-minutes>{t("minutes", { n: p.minutes })}</small>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
