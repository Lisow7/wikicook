"use client";

import { useState, type Ref } from "react";
import { useTranslations } from "next-intl";
import type { PermissionNotifications } from "@/lib/appareil/alerte";
import {
  ecrireDuree,
  etat,
  mettreEnPause,
  MINUTEURS_MAX,
  reprendre,
  restant,
  type Minuteur,
} from "@/lib/domain/minuteurs";
import styles from "./ModeCuisine.module.css";

/**
 * Liste des minuteurs (planche J2, B3) : pause, suppression, minuteur libre, et la promesse
 * honnête de la SPEC (CA3.3). Un <dialog> natif : focus gardé dedans, Échap pour fermer.
 */
export function FeuilleMinuteurs({
  ref,
  minuteurs,
  maintenant,
  libelle,
  notif,
  langue,
  onChanger,
  onLancerLibre,
  onDemanderNotif,
}: {
  ref: Ref<HTMLDialogElement>;
  minuteurs: Minuteur[];
  maintenant: number;
  libelle: (m: Minuteur) => string;
  notif: PermissionNotifications;
  langue: string;
  onChanger: (f: (ms: Minuteur[]) => Minuteur[]) => void;
  onLancerLibre: (minutes: number) => void;
  onDemanderNotif: () => void;
}) {
  const t = useTranslations("Cuisine");
  const [minutes, setMinutes] = useState(5);
  const [demande, setDemande] = useState(false);
  const heure = new Intl.DateTimeFormat(langue, { hour: "numeric", minute: "2-digit" });
  const visibles = minuteurs.filter((m) => etat(m, maintenant) !== "fini");
  const plein = visibles.length >= MINUTEURS_MAX;

  const changer = (id: string, f: (m: Minuteur) => Minuteur | null) =>
    onChanger((ms) => ms.flatMap((m) => (m.id === id ? (f(m) ?? []) : [m])));

  return (
    <dialog
      ref={ref}
      className={styles.feuille}
      aria-labelledby="titre-minuteurs"
      onClick={(e) => {
        // Toucher le voile (hors de la feuille) la ferme.
        if (e.target === e.currentTarget) e.currentTarget.close();
      }}
    >
      <div className={styles.feuilleHaut}>
        <h2 id="titre-minuteurs" className={styles.feuilleTitre}>
          {t("minuteurs")}
        </h2>
        <form method="dialog">
          <button type="submit" className={styles.lienBarre}>
            × {t("fermer")}
          </button>
        </form>
      </div>
      <ul className={styles.feuilleListe}>
        {visibles.map((m) => {
          const e = etat(m, maintenant);
          return (
            <li key={m.id} className={styles.feuilleLigne}>
              <span>{libelle(m)}</span>
              <span className={styles.pastilleTemps}>{ecrireDuree(restant(m, maintenant))}</span>
              <span className={styles.mono}>
                {m.fin === null
                  ? t("resteEnPause")
                  : e === "sonne"
                    ? t("finiA", { heure: heure.format(m.fin) })
                    : t("finA", { heure: heure.format(m.fin) })}
              </span>
              <span className={styles.feuilleActions}>
                {e === "en_cours" && (
                  <button
                    type="button"
                    className={styles.petitBouton}
                    onClick={() => changer(m.id, (x) => mettreEnPause(x, Date.now()))}
                  >
                    {t("pause")}
                  </button>
                )}
                {e === "pause" && (
                  <button
                    type="button"
                    className={styles.petitBouton}
                    onClick={() => changer(m.id, (x) => reprendre(x, Date.now()))}
                  >
                    {t("reprendre")}
                  </button>
                )}
                <button
                  type="button"
                  className={styles.petitBouton}
                  onClick={() => changer(m.id, () => null)}
                >
                  {t("supprimer")}
                </button>
              </span>
            </li>
          );
        })}
      </ul>
      <form
        className={styles.libre}
        onSubmit={(e) => {
          e.preventDefault();
          if (!plein && minutes >= 1 && minutes <= 720) onLancerLibre(minutes);
        }}
      >
        <label className={styles.libreChamp}>
          <span className={styles.mono}>
            {t("minuteurLibre")} · {t("dureeLibre")}
          </span>
          <input
            type="number"
            inputMode="numeric"
            min={1}
            max={720}
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
          />
        </label>
        <button type="submit" className={styles.boutonContour} disabled={plein}>
          {t("lancerLibre")}
        </button>
      </form>
      {plein && <p className={styles.note}>{t("maximum", { n: MINUTEURS_MAX })}</p>}
      <div className={styles.promesse}>
        <p>
          <strong>{t("promesseSur")}</strong> {t("promesseSurTexte")}
        </p>
        <p>
          <strong>{t("promesseTel")}</strong> {t("promesseTelTexte")}
        </p>
      </div>
      {/* L'état à gauche, l'action à droite : un bouton ne se confond pas avec un état. */}
      <div className={styles.notif}>
        <span>
          {t("notifications")}
          <span className={styles.mono} data-etat={notif}>
            {t(`notif.${notif}`)}
          </span>
        </span>
        {notif === "default" && (
          <button
            type="button"
            className={styles.petitBouton}
            onClick={() => {
              setDemande(true);
              onDemanderNotif();
            }}
          >
            {t("notifActiver")}
          </button>
        )}
      </div>
      {/* Le navigateur réduit souvent sa question à une petite icône : on dit où la trouver. */}
      <p className={styles.notifAide} role="status">
        {notif === "denied"
          ? t("notifBloquees")
          : notif === "default" && demande && t("notifQuestion")}
      </p>
    </dialog>
  );
}
