"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { useTranslations } from "next-intl";
import { Champ } from "@/components/Champ/Champ";
import { useSuggestions } from "@/components/Recherche/useSuggestions";
import {
  demandeVisee,
  LIMITES_DEMANDE,
  nomValable,
  type DemandeAffichee,
} from "@/lib/domain/demandes";
import { tousLesMots } from "@/lib/domain/recherche";
import type { Raison } from "./useDemandes";
import styles from "./Demander.module.css";

/**
 * La feuille « Je veux cette recette ». Pendant la frappe, elle dit si le plat est déjà sur le site,
 * ou déjà à l'ardoise. `envoyer` rend la raison d'un échec, sinon null (la feuille se ferme).
 */
export function Formulaire({
  depart,
  demandes,
  langue,
  envoyer,
  fermer,
}: {
  depart: string;
  demandes: readonly DemandeAffichee[];
  langue: "fr" | "en";
  envoyer: (nom: string, pays: string, site: string) => Promise<Raison | null>;
  fermer: () => void;
}) {
  const t = useTranslations("Ardoise");
  const id = useId();
  const dialogue = useRef<HTMLDialogElement>(null);
  const champNom = useRef<HTMLInputElement>(null);
  const [nom, setNom] = useState(depart);
  const [envoi, setEnvoi] = useState(false);
  const [erreur, setErreur] = useState<Raison | "nomRequis" | null>(null);
  const suggestions = useSuggestions(nom, langue, "recette");

  useEffect(() => {
    const d = dialogue.current;
    if (d && !d.open) d.showModal();
  }, []);

  const enLigne =
    suggestions.etat === "pret" && nom.trim().length >= 3
      ? suggestions.liste.find((s) => tousLesMots(nom, [s.titre, s.nomTrouve ?? ""]))
      : undefined;
  const demandee = enLigne ? undefined : demandeVisee(nom, demandes);

  async function partir(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (envoi) return;
    const lu = new FormData(e.currentTarget);
    if (!nomValable(nom)) {
      setErreur("nomRequis");
      return champNom.current?.focus();
    }
    setEnvoi(true);
    setErreur(null);
    const raison = await envoyer(nom.trim(), String(lu.get("pays")).trim(), String(lu.get("site")));
    setEnvoi(false);
    if (raison) setErreur(raison);
    else dialogue.current?.close();
  }

  // Hors de l'ardoise : la feuille garde les couleurs du site.
  return createPortal(
    <dialog
      ref={dialogue}
      className={styles.feuille}
      aria-labelledby={`${id}t`}
      onClose={fermer}
      onClick={(e) => e.target === dialogue.current && dialogue.current?.close()}
    >
      <button
        type="button"
        className={styles.fermer}
        aria-label={t("form.fermer")}
        onClick={() => dialogue.current?.close()}
      >
        ×
      </button>
      {erreur === "trop" ? (
        <div role="alert" className={styles.trop}>
          <h2 id={`${id}t`}>{t("tropTitre")}</h2>
          <p>{t("tropTexte")}</p>
          <button type="button" className={styles.plein} onClick={() => dialogue.current?.close()}>
            {t("voirArdoise")}
          </button>
        </div>
      ) : (
        <form noValidate onSubmit={(e) => void partir(e)}>
          <h2 id={`${id}t`}>{t("form.titre")}</h2>
          <Champ
            ref={champNom}
            libelle={t("form.nom")}
            name="nom"
            value={nom}
            required
            maxLength={LIMITES_DEMANDE.nom}
            autoComplete="off"
            erreur={erreur === "nomRequis" ? t("form.nomRequis") : undefined}
            onChange={(e) => {
              setNom(e.target.value);
              setErreur(null);
            }}
          />
          <div aria-live="polite">
            {enLigne ? (
              <p className={styles.deja}>
                <a href={enLigne.href}>{enLigne.titre}</a>
                <br />
                {t("form.dejaEnLigne")}
              </p>
            ) : demandee ? (
              <p className={styles.deja}>
                <strong>{demandee.nom}</strong>
                <br />
                {t("form.dejaDemandee", { n: Math.max(demandee.voix, 1) })}
              </p>
            ) : null}
          </div>
          <Champ
            libelle={t("form.pays")}
            name="pays"
            maxLength={LIMITES_DEMANDE.pays}
            autoComplete="off"
          />
          {/* Pot de miel : caché, seuls les robots le remplissent. */}
          <input name="site" tabIndex={-1} aria-hidden="true" autoComplete="off" hidden />
          <p className={styles.info}>{t("form.info")}</p>
          {erreur && erreur !== "nomRequis" ? (
            <p role="alert" className={styles.erreur}>
              {t(`echecs.${erreur}`)}
            </p>
          ) : null}
          <button type="submit" className={styles.go} aria-disabled={envoi || undefined}>
            {t(envoi ? "form.envoi" : "form.envoyer")}
          </button>
        </form>
      )}
    </dialog>,
    document.body,
  );
}
