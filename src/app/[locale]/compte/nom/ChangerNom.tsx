"use client";

import { useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { envoyer } from "@/lib/compte/client";
import { annoncer } from "@/lib/compte/resume";
import { useResume } from "@/lib/compte/useResume";
import { SansCompte } from "../SansCompte";
import styles from "../compte.module.css";

type Erreur = "pseudo" | "reserve" | "trop" | "panne";

export function ChangerNom() {
  const t = useTranslations("MonCompte");
  const tc = useTranslations("Compte");
  const router = useRouter();
  const { etat, relire } = useResume();
  const [saisi, setSaisi] = useState<string | null>(null);
  const [erreur, setErreur] = useState<Erreur | null>(null);
  const [envoi, setEnvoi] = useState(false);

  if (etat.etape !== "pret") return <SansCompte etape={etat.etape} relire={relire} />;
  const nom = saisi ?? etat.resume.nom;

  async function enregistrer(e: FormEvent) {
    e.preventDefault();
    if (!nom.trim()) return setErreur("pseudo");
    setEnvoi(true);
    setErreur(null);
    const r = await envoyer("/api/compte/nom", { nom });
    if (r.statut === 200) {
      annoncer("nom");
      router.push("/compte");
      return;
    }
    setEnvoi(false);
    if (r.statut === 401) return relire();
    setErreur(
      r.erreur === "pseudo" || r.erreur === "reserve" || r.erreur === "trop" ? r.erreur : "panne",
    );
  }

  return (
    <form onSubmit={(e) => void enregistrer(e)} noValidate>
      <label className={styles.champ}>
        <span>{t("Nom.champ")}</span>
        <input
          value={nom}
          onChange={(e) => {
            setSaisi(e.target.value);
            setErreur(null);
          }}
          maxLength={40}
          autoComplete="nickname"
          aria-invalid={erreur === "pseudo" || erreur === "reserve"}
          aria-describedby={erreur ? "nom-erreur nom-aide" : "nom-aide"}
        />
        <small id="nom-aide">{t("Nom.aide")}</small>
      </label>
      {erreur && (
        <p id="nom-erreur" className={styles.messageErreur} role="alert">
          {erreur === "panne" ? t("panne") : t(`Nom.erreurs.${erreur}`)}
        </p>
      )}
      <div className={styles.apercu}>
        <small>{t("Nom.apercu")}</small>
        <p>{t.rich("Nom.exemple", { nom: nom.trim() || "…", b: (c) => <strong>{c}</strong> })}</p>
      </div>
      <p className={styles.aide}>{t("Nom.anciennes")}</p>
      <button type="submit" className={styles.principal} disabled={envoi}>
        {envoi ? tc("envoi") : t("Nom.enregistrer")}
      </button>
    </form>
  );
}
