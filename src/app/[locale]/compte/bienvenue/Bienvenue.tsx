"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { Link, useRouter } from "@/i18n/navigation";
import { envoyer, lireCompte, nomFournisseur, type EtatCompte } from "@/lib/compte/client";
import { suiteValide } from "@/lib/compte/suite";
import styles from "../compte.module.css";

type Erreur = "" | "pseudo" | "reserve" | "age" | "indisponible";

export function Bienvenue({ langue }: { langue: "fr" | "en" }) {
  const t = useTranslations("Compte");
  const router = useRouter();
  const [compte, setCompte] = useState<EtatCompte | null | undefined>(undefined);
  const [pseudo, setPseudo] = useState("");
  const [age, setAge] = useState(false);
  const [erreur, setErreur] = useState<Erreur>("");
  const [envoi, setEnvoi] = useState(false);

  // Venu de l'éditeur d'une fiche ? On y retourne une fois le compte créé.
  const continuer = useCallback(() => {
    const suite = suiteValide(new URLSearchParams(window.location.search).get("suite"));
    if (suite) window.location.replace(suite);
    else router.replace({ pathname: "/carnet", query: { synchro: "premiere" } });
  }, [router]);

  useEffect(() => {
    void lireCompte().then((c) => {
      if (c?.connecte && c.profil) {
        continuer();
        return;
      }
      setCompte(c);
      setPseudo(c?.nomPropose ?? "");
    });
  }, [continuer]);

  async function creer(e: FormEvent) {
    e.preventDefault();
    const nom = pseudo.trim();
    if (nom.length < 1 || nom.length > 40) return setErreur("pseudo");
    if (!age) return setErreur("age");
    setEnvoi(true);
    const r = await envoyer("/api/compte/profil", { pseudo: nom, quinzeAns: true, langue });
    setEnvoi(false);
    if (r.statut === 200) {
      continuer();
    } else if (r.erreur === "age" || r.erreur === "pseudo" || r.erreur === "reserve") {
      setErreur(r.erreur);
    } else if (r.statut === 401) {
      setCompte({ connecte: false });
    } else {
      setErreur("indisponible");
    }
  }

  async function annuler() {
    setEnvoi(true);
    await envoyer("/api/compte/annuler");
    router.replace("/carnet");
  }

  if (compte === undefined) return <p aria-busy="true">{t("envoi")}</p>;
  if (!compte?.connecte) {
    return (
      <>
        <p>{compte?.indisponible || compte === null ? t("indisponible") : t("pasConnecte")}</p>
        <Link href="/connexion" prefetch={false} className={styles.principal}>
          {t("seConnecter")}
        </Link>
      </>
    );
  }

  return (
    <form onSubmit={(e) => void creer(e)} noValidate>
      {compte.fournisseur === "email" && compte.email ? (
        <p className={styles.aide}>{t("connecteAvecEmail", { email: compte.email })}</p>
      ) : compte.fournisseur ? (
        <p className={styles.aide}>
          {t("connecteAvec", { fournisseur: nomFournisseur(compte.fournisseur) })}
        </p>
      ) : null}
      <label className={styles.champ}>
        <span>{t("pseudo")}</span>
        <input
          value={pseudo}
          onChange={(e) => setPseudo(e.target.value)}
          maxLength={40}
          autoComplete="nickname"
          aria-invalid={erreur === "pseudo" || erreur === "reserve"}
          aria-describedby="pseudo-aide"
        />
        <small id="pseudo-aide">{t("pseudoAide")}</small>
      </label>
      {erreur === "pseudo" || erreur === "reserve" ? (
        <p className={styles.messageErreur} role="alert">
          {t(erreur === "pseudo" ? "pseudoErreur" : "pseudoErreurReserve")}
        </p>
      ) : null}
      <label className={styles.case}>
        <input
          type="checkbox"
          checked={age}
          onChange={(e) => {
            setAge(e.target.checked);
            if (e.target.checked && erreur === "age") setErreur("");
          }}
          aria-invalid={erreur === "age"}
        />
        <span>
          <strong>{t("age")}</strong>
          <small>{t("ageAide")}</small>
        </span>
      </label>
      {erreur === "age" ? (
        <p className={styles.messageErreur} role="alert">
          {t("ageErreur")}
        </p>
      ) : null}
      {erreur === "indisponible" ? (
        <p className={styles.messageErreur} role="alert">
          {t("indisponible")}
        </p>
      ) : null}
      <p className={styles.aide}>
        {t.rich("conditions", {
          conditions: (c) => (
            <Link href="/conditions" prefetch={false} className={styles.lienTexte}>
              {c}
            </Link>
          ),
          confidentialite: (c) => (
            <Link href="/confidentialite" prefetch={false} className={styles.lienTexte}>
              {c}
            </Link>
          ),
        })}
      </p>
      <button type="submit" className={styles.principal} disabled={envoi}>
        {envoi ? t("envoi") : t("creer")}
      </button>
      <p className={styles.centre}>
        <button
          type="button"
          className={styles.lienTexte}
          onClick={() => void annuler()}
          disabled={envoi}
        >
          {t("annuler")}
        </button>
      </p>
    </form>
  );
}
