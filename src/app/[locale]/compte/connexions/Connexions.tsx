"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { envoyer, nomFournisseur } from "@/lib/compte/client";
import type { SuiteAjout } from "@/lib/compte/relier";
import type { Connexion } from "@/lib/compte/resume";
import { useResume } from "@/lib/compte/useResume";
import reglages from "../../reglages/reglages.module.css";
import { SansCompte } from "../SansCompte";
import styles from "../compte.module.css";

const FOURNISSEURS = ["google", "discord"] as const;
/** Ce qui s'est passé chez Google ou Discord, lu dans l'adresse au retour (`lib/compte/relier.ts`). */
const RETOURS: Record<SuiteAjout, "ajoutee" | "dejaPrise" | "echec"> = {
  ajoutee: "ajoutee",
  "deja-prise": "dejaPrise",
  echec: "echec",
};

/** `focus` : le bouton « Retirer » a disparu, le clavier repart du message. */
type Message = { texte: string; erreur?: boolean; focus?: boolean };

export function Connexions({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("MonCompte");
  const tc = useTranslations("Compte");
  const { etat, relire } = useResume();
  const [message, setMessage] = useState<Message | null>(null);
  const [aRetirer, setARetirer] = useState<Connexion | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const garder = useRef<HTMLButtonElement>(null);
  const mot = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // La question s'ouvre sous la liste : le geste prudent reçoit le focus.
    if (aRetirer) garder.current?.focus();
  }, [aRetirer]);

  useEffect(() => {
    if (message?.focus) mot.current?.focus();
  }, [message]);

  useEffect(() => {
    void Promise.resolve().then(() => {
      const suite = window.location.hash.slice(1);
      if (!Object.hasOwn(RETOURS, suite)) return;
      const cle = RETOURS[suite as SuiteAjout];
      setMessage({ texte: t(`Connexions.${cle}`), erreur: cle !== "ajoutee" });
      // Recharger la page ne redit pas le même mot.
      window.history.replaceState(window.history.state, "", window.location.pathname);
    });
  }, [t]);

  if (etat.etape !== "pret") return <SansCompte etape={etat.etape} relire={relire} />;
  const { connexions, email } = etat.resume;

  async function ajouter(fournisseur: string) {
    setEnvoi(true);
    setMessage(null);
    const r = await envoyer("/api/compte/connexions/ajouter", {
      fournisseur,
      langue,
    });
    if (r.statut === 200 && r.aller) return window.location.assign(r.aller);
    if (r.statut === 401) relire();
    setEnvoi(false);
    setMessage({ texte: t("panne"), erreur: true });
  }

  async function retirer(c: Connexion) {
    setEnvoi(true);
    setMessage(null);
    const r = await envoyer("/api/compte/connexions/retirer", { id: c.id, langue });
    setEnvoi(false);
    setARetirer(null);
    if (r.statut === 200) {
      setMessage({
        texte: t("Connexions.retiree", { nom: nomFournisseur(c.fournisseur) }),
        focus: true,
      });
    } else {
      setMessage({
        texte: r.erreur === "derniere" ? t("Connexions.derniere") : t("panne"),
        erreur: true,
        focus: true,
      });
    }
    relire();
  }

  function renoncer(c: Connexion) {
    setARetirer(null);
    document.getElementById(`retirer-${c.fournisseur}`)?.focus();
  }

  return (
    <>
      <p
        ref={mot}
        tabIndex={-1}
        className={message?.erreur ? styles.messageErreur : styles.messageOk}
        role="status"
      >
        {message?.texte}
      </p>
      <ul className={styles.connexions}>
        {FOURNISSEURS.map((f) => {
          const c = connexions.find((x) => x.fournisseur === f);
          const nom = nomFournisseur(f);
          return (
            <li key={f} className={reglages.ligne}>
              <span>
                {nom}
                <span className={`${reglages.sous} ${styles.coupe}`}>
                  {c ? c.email : t("Connexions.pasReliee")}
                </span>
              </span>
              {!c ? (
                <button
                  type="button"
                  className={styles.lienTexte}
                  aria-label={t("Connexions.ajouterA", { nom })}
                  disabled={envoi}
                  onClick={() => void ajouter(f)}
                >
                  {t("Connexions.ajouter")}
                </button>
              ) : c.retirable ? (
                <button
                  type="button"
                  className={styles.lienTexte}
                  id={`retirer-${f}`}
                  aria-label={t("Connexions.retirerA", { nom })}
                  aria-expanded={aRetirer?.id === c.id}
                  disabled={envoi}
                  onClick={() => setARetirer(c)}
                >
                  {t("Connexions.retirer")}
                </button>
              ) : (
                <span className={reglages.valeur}>{t("Connexions.reliee")}</span>
              )}
            </li>
          );
        })}
        <li className={reglages.ligne}>
          <span>
            {t("Connexions.code")}
            <span className={`${reglages.sous} ${styles.coupe}`}>{email}</span>
          </span>
          <span className={reglages.valeur}>{t("Connexions.toujours")}</span>
        </li>
      </ul>
      {aRetirer && (
        <div className={styles.confirmation} role="group" aria-labelledby="retirer-question">
          <p id="retirer-question">
            <strong>
              {t("Connexions.confirmer", { nom: nomFournisseur(aRetirer.fournisseur) })}
            </strong>
          </p>
          {aRetirer.adresseApres && aRetirer.adresseApres !== email?.toLowerCase() && (
            <p>
              {t.rich("Connexions.nouvelleAdresse", {
                email: aRetirer.adresseApres,
                b: (c) => <strong className={styles.coupe}>{c}</strong>,
              })}
            </p>
          )}
          <div className={styles.deux}>
            <button
              ref={garder}
              type="button"
              className={styles.contour}
              onClick={() => renoncer(aRetirer)}
            >
              {t("Connexions.garder")}
            </button>
            <button
              type="button"
              className={styles.danger}
              disabled={envoi}
              onClick={() => void retirer(aRetirer)}
            >
              {envoi ? tc("envoi") : t("Connexions.retirer")}
            </button>
          </div>
        </div>
      )}
      <div className={styles.apercu}>
        <p>
          <strong>{t("Connexions.pourquoiTitre")}</strong>
        </p>
        <p>
          {t("Connexions.pourquoi")} {t("Connexions.derniere")}
        </p>
      </div>
    </>
  );
}
