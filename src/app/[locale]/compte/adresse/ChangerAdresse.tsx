"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { envoyer } from "@/lib/compte/client";
import { annoncer } from "@/lib/compte/resume";
import { useResume } from "@/lib/compte/useResume";
import { SansCompte } from "../SansCompte";
import styles from "../compte.module.css";

type Erreur = "format" | "meme" | "faux" | "trop" | "panne";
const CONNUES = ["format", "meme", "faux", "trop"] as const;
const erreurDe = (e?: string): Erreur => CONNUES.find((c) => c === e) ?? "panne";

/** La nouvelle adresse, puis le code qu'elle a reçu : les mêmes gestes qu'à la connexion. */
export function ChangerAdresse({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("MonCompte");
  const tc = useTranslations("Compte");
  const router = useRouter();
  const { etat, relire } = useResume();
  const [etape, setEtape] = useState<"adresse" | "code">("adresse");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState<Erreur | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (etape === "code") titre.current?.focus();
  }, [etape]);

  if (etat.etape !== "pret") return <SansCompte etape={etat.etape} relire={relire} />;

  async function poster(route: string, corps: unknown) {
    setEnvoi(true);
    setErreur(null);
    const r = await envoyer(route, corps);
    if (r.statut === 200) return r;
    setEnvoi(false);
    if (r.statut === 401) relire();
    else setErreur(erreurDe(r.erreur));
    return null;
  }

  async function demander(e: FormEvent) {
    e.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setErreur("format");
    if (await poster("/api/compte/adresse", { email: email.trim(), langue })) {
      setEnvoi(false);
      setCode("");
      setEtape("code");
    }
  }

  async function valider(e: FormEvent) {
    e.preventDefault();
    if (!/^\d{6}$/.test(code.replace(/\s+/g, ""))) return setErreur("faux");
    const r = await poster("/api/compte/adresse/verifier", { email: email.trim(), code, langue });
    if (r) {
      annoncer(r.prevenue ? "adressePrevenue" : "adresse");
      router.push("/compte");
    }
  }

  const message = erreur && (
    <p id="adresse-erreur" className={styles.messageErreur} role="alert">
      {erreur === "panne" ? t("panne") : t(`Adresse.erreurs.${erreur}`)}
    </p>
  );

  if (etape === "code") {
    return (
      <form onSubmit={(e) => void valider(e)} noValidate>
        <h2 ref={titre} tabIndex={-1} className={styles.titreEmail}>
          {t("Adresse.codeTitre")}
        </h2>
        <p>
          {t.rich("Adresse.codeEnvoye", {
            email: email.trim(),
            b: (c) => <strong className={styles.coupe}>{c}</strong>,
          })}
        </p>
        <label className={styles.champ}>
          <span>{tc("codeLibelle")}</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={9}
            className={styles.code}
            aria-invalid={erreur === "faux"}
            aria-describedby={erreur ? "adresse-erreur code-aide" : "code-aide"}
          />
          <small id="code-aide">{t("Adresse.codeAide")}</small>
        </label>
        {message}
        <button type="submit" className={styles.principal} disabled={envoi}>
          {envoi ? tc("envoi") : tc("codeValider")}
        </button>
        <p className={styles.centre}>
          <button
            type="button"
            className={styles.lienTexte}
            onClick={() => {
              setEtape("adresse");
              setErreur(null);
            }}
          >
            {tc("codeChangerAdresse")}
          </button>
        </p>
      </form>
    );
  }

  return (
    <form onSubmit={(e) => void demander(e)} noValidate>
      {etat.resume.email && (
        <p>
          {t("Adresse.actuelle")}
          <br />
          <strong className={styles.coupe}>{etat.resume.email}</strong>
        </p>
      )}
      <label className={styles.champ}>
        <span>{t("Adresse.nouvelle")}</span>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          inputMode="email"
          autoComplete="email"
          maxLength={254}
          aria-invalid={erreur === "format" || erreur === "meme"}
          aria-describedby={erreur ? "adresse-erreur adresse-aide" : "adresse-aide"}
        />
        <small id="adresse-aide">{t("Adresse.aide")}</small>
      </label>
      {message}
      <button type="submit" className={styles.principal} disabled={envoi}>
        {envoi ? tc("envoi") : t("Adresse.recevoir")}
      </button>
      <p className={styles.aide}>{t("Adresse.role")}</p>
    </form>
  );
}
