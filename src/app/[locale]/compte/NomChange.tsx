"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { changerNom, type ErreurNom } from "@/lib/compte/nomAffiche";
import type { MaMesure } from "@/lib/domain/gestion";
import { Contester } from "../participation/Contester";
import page from "./compte.module.css";
import styles from "./mon-compte.module.css";

/** « Votre nom a été changé » (planche « Garder la main ») : en choisir un autre, ou contester. */
export function NomChange({
  mesure,
  nom: actuel,
  fini,
  relire,
}: {
  mesure: MaMesure;
  nom: string;
  fini: () => void;
  relire: () => void;
}) {
  const t = useTranslations("MonCompte");
  const tp = useTranslations("Participation");
  const [nom, setNom] = useState(actuel);
  const [erreur, setErreur] = useState<ErreurNom | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [conteste, setConteste] = useState(false);

  async function enregistrer(e: FormEvent) {
    e.preventDefault();
    if (envoi) return;
    setEnvoi(true);
    setErreur(null);
    const echec = await changerNom(nom);
    setEnvoi(false);
    if (!echec) return fini();
    if (echec === "connexion") return relire();
    setErreur(echec);
  }

  return (
    <section className={styles.nomChange} aria-labelledby="nom-change">
      <h2 id="nom-change">{t("nomChange.titre")}</h2>
      <p>{t("nomChange.texte")}</p>
      <form onSubmit={(e) => void enregistrer(e)} noValidate>
        <label className={page.champ}>
          <span>{t("Nom.champ")}</span>
          <input
            value={nom}
            onChange={(e) => {
              setNom(e.target.value);
              setErreur(null);
            }}
            maxLength={40}
            autoComplete="nickname"
            aria-invalid={erreur === "pseudo" || erreur === "reserve"}
            aria-describedby={erreur ? "nom-change-erreur" : undefined}
          />
        </label>
        {erreur && (
          <p id="nom-change-erreur" className={page.messageErreur} role="alert">
            {erreur === "panne" ? t("panne") : t(`Nom.erreurs.${erreur}`)}
          </p>
        )}
        <div className={styles.boutons}>
          <button type="submit" className={page.principal} aria-disabled={envoi}>
            {t("Nom.enregistrer")}
          </button>
          {mesure.contestable && !conteste ? (
            <button type="button" className={page.contour} onClick={() => setConteste(true)}>
              {tp("contester")}
            </button>
          ) : null}
        </div>
      </form>
      <Contester
        genre="mesure"
        ouvert={conteste}
        libelle={tp("mesures.pourquoi")}
        recours={{ id: mesure.id, texte: mesure.contestation, contestable: mesure.contestable }}
      />
    </section>
  );
}
