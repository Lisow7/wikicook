import type { ReactNode } from "react";
import { getLocale, getTranslations } from "next-intl/server";
import { DonneesStructurees } from "@/components/DonneesStructurees/DonneesStructurees";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { CATEGORIES, type Categorie } from "@/lib/contenu/lexique";
import { entreesDe, leLexique } from "@/lib/data/lexique";
import { adresseAbsolue } from "@/lib/referencement/adresses";
import { ariane } from "@/lib/referencement/ariane";
import styles from "./Cadre.module.css";

/**
 * Le cadre d'une catégorie et d'un mot : fil d'Ariane dès 600 px, catégories à gauche sur
 * ordinateur (planche F12, D4). Sur téléphone, le retour de l'en-tête suffit (planche F16).
 */
export async function Cadre({
  categorie,
  mot,
  adresse,
  langue,
  children,
}: {
  categorie: Categorie;
  /** Le mot ouvert, au bout du fil d'Ariane. */
  mot?: string;
  /** Son adresse dans le lexique. */
  adresse?: string;
  langue?: string;
  children: ReactNode;
}) {
  const t = await getTranslations("Lexique");
  const locale = (await getLocale()) as Locale;
  const lien = (c: Categorie) => ({ pathname: "/lexique/[slug]" as const, params: { slug: c } });
  return (
    <>
      <DonneesStructurees
        donnees={ariane([
          [t("titre"), adresseAbsolue("/lexique", locale)],
          [t(`categories.${categorie}`), adresseAbsolue(lien(categorie), locale)],
          ...(mot && adresse
            ? [
                [
                  mot,
                  adresseAbsolue(
                    { pathname: "/lexique/[slug]", params: { slug: adresse } },
                    locale,
                  ),
                ] as const,
              ]
            : []),
        ])}
      />
      <div className={styles.cadre}>
        <nav className={styles.cote} aria-labelledby="cote-lexique">
          <p id="cote-lexique">
            {t("titre")} · {t("mots", { n: leLexique(locale).entrees.length })}
          </p>
          <ul>
            {CATEGORIES.map((c) => (
              <li key={c}>
                <Link
                  prefetch={false}
                  href={lien(c)}
                  aria-current={c === categorie ? (mot ? "true" : "page") : undefined}
                >
                  {t(`categories.${c}`)}
                  <small>{entreesDe(c, locale).length}</small>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <main className={styles.page} lang={langue}>
          <nav aria-label={t("filAriane")} className={styles.ariane}>
            <ol>
              <li>
                <Link prefetch={false} href="/lexique">
                  {t("titre")}
                </Link>
              </li>
              {mot ? (
                <>
                  <li>
                    <Link prefetch={false} href={lien(categorie)}>
                      {t(`categories.${categorie}`)}
                    </Link>
                  </li>
                  <li aria-current="page">{mot}</li>
                </>
              ) : (
                <li aria-current="page">{t(`categories.${categorie}`)}</li>
              )}
            </ol>
          </nav>
          {children}
        </main>
      </div>
      <PiedDePage
        memePage={{ pathname: "/lexique/[slug]", params: { slug: adresse ?? categorie } }}
      />
    </>
  );
}
