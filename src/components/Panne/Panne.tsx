"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { NOM_DU_SITE } from "@/config/site";
import { getPathname } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { lireRecetteEnCours, type RecetteEnCours } from "@/lib/appareil/cuisine";
import { prevenirPanne } from "@/lib/observabilite/prevenir";
import { Poele } from "./Poele";
import styles from "./Panne.module.css";

const ADRESSE = "contact@wikicook.fr";

/** Ce que Next.js donne à une page de panne. */
export interface PropsPanne {
  error: unknown;
  retry: () => void;
}

/** Le code qui retrouve la panne dans nos journaux : seulement quand elle vient du serveur. */
function codeDe(error: unknown): string | null {
  const code = error instanceof Error && "digest" in error ? error.digest : null;
  return typeof code === "string" && /^[\w-]{1,40}$/.test(code) ? code : null;
}

function Gabarit({
  haut,
  titre,
  children,
}: {
  haut: ReactNode;
  titre: string;
  children: ReactNode;
}) {
  const h1 = useRef<HTMLHeadingElement>(null);
  // La page a changé sans être rechargée : le titre reçoit le focus, les lecteurs d'écran le disent.
  useEffect(() => h1.current?.focus(), []);
  return (
    <>
      {haut}
      <main className={styles.page}>
        <Poele />
        <div>
          <h1 ref={h1} tabIndex={-1}>
            {titre}
          </h1>
          {children}
        </div>
      </main>
    </>
  );
}

/** « Quelque chose a brûlé. » : notre panne, dite avec le ton du site, et comment continuer. */
export function Panne({ error, retry }: PropsPanne) {
  const t = useTranslations("Panne");
  const accueil = getPathname({ locale: useLocale() as Locale, href: "/" });
  const code = codeDe(error);
  useEffect(() => prevenirPanne(error), [error]);
  const morceaux = {
    adresse: ADRESSE,
    mail: (m: ReactNode) => <a href={`mailto:${ADRESSE}`}>{m}</a>,
  };
  return (
    <Gabarit
      titre={t("titre")}
      haut={
        <nav aria-label={NOM_DU_SITE} className={styles.marque}>
          <a href={accueil}>
            {NOM_DU_SITE}
            <span aria-hidden="true">.</span>
          </a>
        </nav>
      }
    >
      <p>{t("texte")}</p>
      <div className={styles.actions}>
        <button type="button" onClick={retry}>
          {t("reessayer")}
        </button>
        <a href={accueil}>{t("accueil")}</a>
      </div>
      <p className={styles.code}>
        {code
          ? t.rich("encoreCode", { ...morceaux, code: (c) => <code>{c}</code>, numero: code })
          : t.rich("encore", morceaux)}
      </p>
    </Gabarit>
  );
}

/** La même, en pleine cuisine : la recette en cours est sur l'appareil, rien n'est perdu. */
export function PanneCuisine({ error }: PropsPanne) {
  const t = useTranslations("Panne");
  const locale = useLocale() as Locale;
  const { region, slug } = useParams<{ region: string; slug: string }>();
  const [enCours, setEnCours] = useState<RecetteEnCours | null>(null);
  useEffect(() => prevenirPanne(error), [error]);
  useEffect(() => {
    void lireRecetteEnCours().then((r) =>
      setEnCours(r?.adresse === window.location.pathname ? r : null),
    );
  }, []);
  const n = enCours && enCours.ecran >= 1 && enCours.ecran <= enCours.total ? enCours.ecran : null;
  return (
    <Gabarit
      titre={t("titre")}
      haut={
        enCours && (
          <p className={styles.barre}>
            {enCours.titre}
            {n && ` · ${t("etape", { n })}`}
          </p>
        )
      }
    >
      <p>{n ? t("cuisine", { n }) : t("cuisineSansEtape")}</p>
      <div className={styles.actions}>
        {/* Recharger repart d'une page neuve, qui relit la recette en cours. */}
        <button type="button" onClick={() => window.location.reload()}>
          {n ? t("reprendre", { n }) : t("reessayer")}
        </button>
        <a
          href={getPathname({
            locale,
            href: { pathname: "/recettes/[region]/[slug]", params: { region, slug } },
          })}
        >
          {t("voirRecette")}
        </a>
      </div>
    </Gabarit>
  );
}
