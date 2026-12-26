"use client";

import { useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";
import { DELAI, type Decisions } from "./useDecisions";

/**
 * Le bandeau du bas (planche « À faire ») : la décision prise, « Annuler » et le temps qui reste,
 * ou l'envoi qui a échoué. `rendre` replace le focus quand le bandeau s'en va avec lui.
 */
export function Annonce({
  decisions: d,
  erreur: dire,
  rendre,
}: {
  decisions: Decisions;
  /** Une page qui n'a pas de ligne à rendre dit autrement qu'un envoi a échoué. */
  erreur?: (statut: number) => string;
  rendre: (id?: string) => void;
}) {
  const t = useTranslations("Decider");
  const bouton = useRef<HTMLButtonElement>(null);
  const avaitLeFocus = useRef(false);
  const { enCours, echec } = d;

  useEffect(() => {
    if (enCours) bouton.current?.focus({ preventScroll: true });
    else if (avaitLeFocus.current && !echec) rendre();
    avaitLeFocus.current = false;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- seulement quand la décision change
  }, [enCours]);

  const erreur = (statut: number) =>
    statut === 0
      ? t("echecReseau")
      : statut === 409
        ? t("echecChangee")
        : statut === 404
          ? t("echecTraitee")
          : statut === 403
            ? t("echecRole")
            : statut === 401
              ? t("echecConnexion")
              : t("echecServeur");
  const passager = echec !== null && (echec.statut === 0 || echec.statut >= 500);

  return (
    <>
      <p className={styles.cache} role="status">
        {enCours?.texte}
      </p>
      {enCours ? (
        <div
          className={r.annonce}
          onPointerEnter={(e) => e.pointerType === "mouse" && d.tenir(true)}
          onPointerLeave={() => d.tenir(false)}
        >
          <span aria-hidden="true">{enCours.texte}</span>
          <button
            ref={bouton}
            type="button"
            onFocus={() => {
              avaitLeFocus.current = true;
            }}
            onBlur={(e) => {
              // Retiré de la page avec le focus : pas de nouvel élément visé.
              if (e.relatedTarget) avaitLeFocus.current = false;
            }}
            onClick={() => {
              avaitLeFocus.current = false;
              d.annuler();
              rendre(enCours.id);
            }}
          >
            {t("annuler")} <span aria-hidden="true">{d.reste}</span>
          </button>
          <i style={{ inlineSize: `${(d.reste / DELAI) * 100}%` }} />
        </div>
      ) : echec ? (
        <div className={r.annonce} data-echec>
          <span role="alert">{(dire ?? erreur)(echec.statut)}</span>
          <button type="button" onClick={passager ? d.reessayer : d.fermerEchec}>
            {passager ? t("reessayer") : t("compris")}
          </button>
        </div>
      ) : null}
    </>
  );
}
