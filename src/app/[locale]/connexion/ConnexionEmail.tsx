"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/navigation";
import { lireCompte } from "@/lib/compte/client";
import { useTurnstile } from "@/lib/contribuer/useTurnstile";
import styles from "../compte/compte.module.css";

type Erreur = "" | "format" | "faux" | "trop" | "essais" | "robot" | "indisponible";
const ATTENTE_S = 60;

async function poster(route: string, corps: unknown) {
  try {
    const r = await fetch(route, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corps),
      credentials: "same-origin",
    });
    const lu = (await r.json().catch(() => ({}))) as { erreur?: string; aller?: string };
    return { statut: r.status, ...lu };
  } catch {
    return { statut: 0, erreur: "indisponible" };
  }
}

/**
 * Connexion par e-mail (CA8.1, planche J6 A1-A3) : l'adresse, puis le code à 6 chiffres reçu.
 * L'anti-robot Turnstile n'est chargé qu'au premier toucher du champ (pas pour tout le monde).
 * La vérification est une étape après « Recevoir un code » : le formulaire laisse la place à
 * « Vérification… » (seule à l'écran, `data-seul`), et à la case de Cloudflare si elle est demandée, puis l'envoi continue seul.
 */
export function ConnexionEmail({ langue, cleSite }: { langue: "fr" | "en"; cleSite: string }) {
  const t = useTranslations("Compte");
  const [etape, setEtape] = useState<"adresse" | "code">("adresse");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState<Erreur>("");
  const [envoi, setEnvoi] = useState(false);
  const [actif, setActif] = useState(false);
  const [attente, setAttente] = useState(0);
  const [verif, setVerif] = useState(false);
  const [caseVisible, setCaseVisible] = useState(false);
  const titre = useRef<HTMLHeadingElement>(null);
  const titreVerif = useRef<HTMLHeadingElement>(null);
  const { zone, obtenir, renouveler } = useTurnstile(actif, cleSite, langue, {
    surDemande: { interaction: setCaseVisible },
  });
  // Venu de l'éditeur d'une fiche ? (/connexion?suite=…) On y revient après la connexion.
  const suite = () => new URLSearchParams(window.location.search).get("suite") ?? undefined;

  // Déjà connecté (l'en-tête ne le savait pas encore sur cet appareil) : droit au compte.
  const router = useRouter();
  useEffect(() => {
    void lireCompte().then((c) => {
      if (c?.connecte && !suite()) router.replace("/compte");
    });
  }, [router]);

  useEffect(() => {
    if (attente <= 0) return;
    const id = setTimeout(() => setAttente((a) => a - 1), 1000);
    return () => clearTimeout(id);
  }, [attente]);

  useEffect(() => {
    if (etape === "code") titre.current?.focus();
  }, [etape]);

  useEffect(() => {
    if (verif) titreVerif.current?.focus();
  }, [verif]);

  async function demander(e?: FormEvent) {
    e?.preventDefault();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setErreur("format");
    setActif(true);
    setEnvoi(true);
    setErreur("");
    setVerif(true);
    const jeton = await obtenir();
    setVerif(false);
    const r = await poster("/api/compte/email", {
      email: email.trim(),
      langue,
      suite: suite(),
      jeton,
    });
    renouveler();
    setEnvoi(false);
    if (r.statut === 200) {
      setEtape("code");
      setCode("");
      setAttente(ATTENTE_S);
    } else {
      setErreur((r.erreur as Erreur) || "indisponible");
    }
  }

  async function valider(e: FormEvent) {
    e.preventDefault();
    const chiffres = code.replace(/\s+/g, "");
    if (!/^\d{6}$/.test(chiffres)) return setErreur("faux");
    setEnvoi(true);
    setErreur("");
    const r = await poster("/api/compte/email/verifier", {
      email: email.trim(),
      code: chiffres,
      langue,
      suite: suite(),
    });
    if (r.statut === 200 && r.aller) {
      window.location.assign(r.aller);
      return;
    }
    setEnvoi(false);
    setErreur((r.erreur as Erreur) || "indisponible");
  }

  const message = erreur ? (
    <p id="email-erreur" className={styles.messageErreur} role="alert">
      {t(`emailErreurs.${erreur}`)}
    </p>
  ) : null;

  const formulaire =
    etape === "code" ? (
      <form onSubmit={(e) => void valider(e)} noValidate className={styles.blocEmail} data-seul>
        <h2 ref={titre} tabIndex={-1} className={styles.titreEmail}>
          {t("codeTitre")}
        </h2>
        <p>{t.rich("codeEnvoye", { email, b: (c) => <strong>{c}</strong> })}</p>
        <label className={styles.champ}>
          <span>{t("codeLibelle")}</span>
          <input
            value={code}
            onChange={(e) => setCode(e.target.value)}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={9}
            className={styles.code}
            aria-invalid={erreur === "faux"}
            aria-describedby={erreur ? "email-erreur code-aide" : "code-aide"}
          />
          <small id="code-aide">{t("codeAide")}</small>
        </label>
        {message}
        <button type="submit" className={styles.principal} disabled={envoi}>
          {envoi ? t("envoi") : t("codeValider")}
        </button>
        <p className={styles.centre}>
          <button
            type="button"
            className={styles.lienTexte}
            disabled={envoi || attente > 0}
            onClick={() => void demander()}
          >
            {attente > 0 ? t("codeRenvoyerDans", { s: attente }) : t("codeRenvoyer")}
          </button>
        </p>
        <p className={styles.centre}>
          <button
            type="button"
            className={styles.lienTexte}
            onClick={() => {
              setEtape("adresse");
              setErreur("");
            }}
          >
            {t("codeChangerAdresse")}
          </button>
        </p>
        <p className={styles.aide}>{t("codeLien")}</p>
      </form>
    ) : (
      <form onSubmit={(e) => void demander(e)} noValidate className={styles.blocEmail}>
        <label className={styles.champ}>
          <span>{t("emailLibelle")}</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onFocus={() => setActif(true)}
            inputMode="email"
            autoComplete="email"
            maxLength={254}
            aria-invalid={erreur === "format"}
            aria-describedby={erreur ? "email-erreur email-aide" : "email-aide"}
          />
          <small id="email-aide">{t("emailAide")}</small>
        </label>
        {message}
        <button type="submit" className={styles.contourLarge} disabled={envoi}>
          {envoi ? t("envoi") : t("emailEnvoyer")}
        </button>
      </form>
    );

  const verification = (
    <div className={styles.blocEmail} data-seul>
      <h2 ref={titreVerif} tabIndex={-1} className={styles.titreEmail}>
        {t("verifTitre")}
      </h2>
      <p role="status">{caseVisible ? t("verifCase") : t("verifEnCours")}</p>
    </div>
  );

  return (
    <>
      {verif ? verification : formulaire}
      {/* Une seule zone pour le widget : il survit au passage de l'adresse au code. */}
      <div ref={zone} />
    </>
  );
}
