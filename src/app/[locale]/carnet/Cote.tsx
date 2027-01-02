"use client";

import type { ReactNode, Ref } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import styles from "./carnet.module.css";

export const LISTES = ["favoris", "collections", "courses", "cuisine"] as const;
export type IdListe = (typeof LISTES)[number];

/**
 * Le titre, les quatre compteurs et « Moi ». Rendu aussi par le serveur, sans les nombres : la page
 * garde la même forme quand le carnet arrive de l'appareil (CLS).
 */
export function Cote({
  ref,
  vue,
  nombres,
  children,
}: {
  ref?: Ref<HTMLHeadingElement>;
  vue: IdListe | null;
  nombres?: Record<IdListe, number>;
  children: ReactNode;
}) {
  const t = useTranslations("Carnet");
  const tc = useTranslations("Compte");
  return (
    <div className={styles.cote} data-ferme={!!vue || undefined}>
      <h1 ref={ref} tabIndex={-1}>
        {t("titre")}
      </h1>
      <nav aria-label={t("onglets")}>
        <ul className={styles.compteurs}>
          {LISTES.map((id) => (
            <li key={id}>
              <Link
                prefetch={false}
                href={{ pathname: "/carnet", query: { onglet: id } }}
                aria-current={vue === id ? "page" : undefined}
                data-choisi={(vue ?? "favoris") === id || undefined}
              >
                <span>{nombres ? nombres[id] : "\u00a0"}</span>
                <span>{t(id)}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      {/* Sans compte seulement : caché par `data-compte`, donc sans saut à l'affichage. */}
      <div className={styles.partout}>
        <p>
          <strong>{t("partoutTitre")}</strong> {t("partoutTexte")}
        </p>
        {/* Safari efface les données d'un site pas ouvert depuis 7 jours : `data-iphone`, même règle. */}
        <p>
          <strong>{t("iphoneTitre")}</strong> {t("iphoneTexte")}
        </p>
        <Link prefetch={false} href="/connexion">
          {tc("seConnecter")}
        </Link>
      </div>
      {children}
    </div>
  );
}
