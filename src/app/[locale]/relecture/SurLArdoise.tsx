"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";
import { Ecarter } from "./DemandeDePlat";
import type { DemandeDeRecette } from "./types";
import type { Decision } from "./useDecisions";
import { useEnvoi } from "./useEnvoi";

/**
 * Ce qui est à l'ardoise, le plus demandé d'abord : « Je l'écris » le dit à tout le monde. Une
 * recette mise en ligne sous le même nom quitte l'ardoise toute seule.
 */
export function SurLArdoise({
  demandes,
  changer,
  decider,
}: {
  demandes: DemandeDeRecette[];
  /** Montre tout de suite le nouveau statut. */
  changer: (id: string, statut: "listed" | "writing") => void;
  decider: (d: Decision) => void;
}) {
  const t = useTranslations("Relecture");
  const { envoyer } = useEnvoi();
  const [ecartee, setEcartee] = useState<DemandeDeRecette | null>(null);

  async function ecrire(d: DemandeDeRecette, oui: boolean) {
    const statut = oui ? "writing" : "listed";
    changer(d.id, statut);
    const { statut: code } = await envoyer("/api/relecture/demande", { id: d.id, statut });
    if (code !== 200) changer(d.id, oui ? "listed" : "writing");
  }

  return (
    <>
      <details className={r.ardoise}>
        <summary className={r.lien}>{t("plat.ardoise", { n: demandes.length })}</summary>
        <ul className={r.lignes}>
          {demandes.map((d) => (
            <li key={d.id} className={r.demande}>
              <strong data-ligne={d.id} tabIndex={-1}>
                {d.nom}
              </strong>
              <small className={r.meta}>
                {[d.pays, t("plat.personnes", { n: d.voix })].filter(Boolean).join(" · ")}
              </small>
              {d.recette && d.recette_nom ? (
                <p className={r.motif}>{t("plat.ressembleRecette", { nom: d.recette_nom })}</p>
              ) : null}
              <div className={r.boutons}>
                <button
                  type="button"
                  className={r.contour}
                  onClick={() => setEcartee(d)}
                  aria-label={t("plat.retirerNom", { nom: d.nom })}
                >
                  {t("plat.retirer")}
                </button>
                {d.recette && d.recette_nom ? (
                  <button
                    type="button"
                    className={r.contour}
                    onClick={() => {
                      const { recette, recette_nom: nom } = d;
                      decider({
                        id: d.id,
                        texte: t("plat.reliee", { nom: nom ?? "" }),
                        envoyer: (survit) =>
                          envoyer(
                            "/api/relecture/demande",
                            { id: d.id, statut: "published", recette },
                            survit,
                          ),
                      });
                    }}
                  >
                    {t("plat.cEst", { nom: d.recette_nom })}
                  </button>
                ) : null}
                <button
                  type="button"
                  className={d.statut === "writing" ? r.plein : r.contour}
                  aria-pressed={d.statut === "writing"}
                  onClick={() => void ecrire(d, d.statut !== "writing")}
                >
                  {t("plat.jeLEcris")}
                  <span className={styles.cache}> : {d.nom}</span>
                </button>
              </div>
            </li>
          ))}
        </ul>
      </details>
      {ecartee ? <Ecarter d={ecartee} decider={decider} fermer={() => setEcartee(null)} /> : null}
    </>
  );
}
