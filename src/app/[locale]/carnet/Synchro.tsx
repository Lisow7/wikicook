"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { ecouter, lireCarnet, vivants, type Carnet } from "@/lib/appareil/carnet";
import { synchroniser, type EtatSynchro } from "@/lib/appareil/synchro";
import { lireCompte } from "@/lib/compte/client";
import styles from "./carnet.module.css";

type Etat = EtatSynchro | "lecture" | "en-cours";

/** Empreinte d'un carnet : change dès qu'un élément est posé (toute écriture avance une date). */
function empreinte(c: Carnet): string {
  let max = 0;
  for (const e of Object.values(c)) max = Math.max(max, e.t);
  return `${Object.keys(c).length}:${max}`;
}

const DELAI = 2000;

/**
 * Bandeau du carnet (planche J4 A2, C3) : sans compte, rien ne quitte l'appareil ; connecté,
 * le carnet est réuni avec le compte à l'ouverture, 2 s après chaque changement et au retour
 * du réseau.
 */
export function Synchro() {
  const t = useTranslations("Compte");
  const tc = useTranslations("Carnet");
  const [etat, setEtat] = useState<Etat>("lecture");
  const [fusion, setFusion] = useState<{
    favoris: number;
    collections: number;
    courses: number;
  } | null>(null);
  const actif = useRef(false);
  const derniere = useRef("");

  useEffect(() => {
    let minuterie: ReturnType<typeof setTimeout> | undefined;
    let fini = false;

    async function lancer() {
      if (!actif.current || fini) return;
      setEtat((e) => (e === "a-jour" ? e : "en-cours"));
      const resultat = await synchroniser();
      if (fini) return;
      if (resultat === "sans-compte" || resultat === "profil-a-creer") actif.current = false;
      derniere.current = empreinte(await lireCarnet());
      setEtat(resultat);
      return resultat;
    }

    void lireCompte().then(async (compte) => {
      if (fini) return;
      if (compte === null) return setEtat("hors-ligne");
      if (compte.indisponible) return setEtat("indisponible");
      if (!compte.connecte) return setEtat("sans-compte");
      if (!compte.profil) return setEtat("profil-a-creer");
      actif.current = true;
      const r = await lancer();
      const params = new URLSearchParams(window.location.search);
      if (r === "a-jour" && params.get("synchro") === "premiere") {
        const c = await lireCarnet();
        setFusion({
          favoris: vivants(c, "favori").length,
          collections: vivants(c, "collection").length,
          courses: vivants(c, "courses").length,
        });
        params.delete("synchro");
        const reste = params.toString();
        window.history.replaceState(
          null,
          "",
          window.location.pathname + (reste ? `?${reste}` : ""),
        );
      }
    });

    const arreter = ecouter((c) => {
      if (!actif.current || empreinte(c) === derniere.current) return;
      clearTimeout(minuterie);
      minuterie = setTimeout(() => void lancer(), DELAI);
    });
    const enLigne = () => void lancer();
    window.addEventListener("online", enLigne);
    return () => {
      fini = true;
      clearTimeout(minuterie);
      arreter();
      window.removeEventListener("online", enLigne);
    };
  }, []);

  return (
    <>
      {fusion && (
        <div className={styles.fusion} role="status">
          <p>
            <strong>{t("fusionTitre")}</strong>
          </p>
          <p>{t("fusionTexte", fusion)}</p>
          <p className={styles.aide}>{t("fusionAide")}</p>
          <button type="button" className={styles.lienBouton} onClick={() => setFusion(null)}>
            {t("fermer")}
          </button>
        </div>
      )}
      <p className={styles.bandeau} data-synchro={etat}>
        {etat === "lecture" && tc("chargement")}
        {etat === "sans-compte" && (
          <>
            {tc("surCetAppareil")}{" "}
            <Link href="/connexion" prefetch={false}>
              {t("seConnecter")}
            </Link>
          </>
        )}
        {etat === "profil-a-creer" && (
          <Link href="/compte/bienvenue" prefetch={false}>
            {t("terminerCompte")}
          </Link>
        )}
        {etat === "en-cours" && t("synchroEnCours")}
        {etat === "a-jour" && t("synchronise")}
        {etat === "hors-ligne" && t("horsLigne")}
        {etat === "indisponible" && t("indisponibleBandeau")}
      </p>
    </>
  );
}
