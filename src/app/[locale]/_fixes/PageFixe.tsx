import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import type { ReactNode } from "react";
import { EnTetePage } from "@/components/EnTete/EnTetePage";
import { PiedDePage } from "@/components/PiedDePage/PiedDePage";
import { routing } from "@/i18n/routing";
import { alternatesOriginale, alternatesTraduites } from "@/lib/referencement/adresses";
import { pageFixe } from "@/lib/contenu/lirePagesFixes";
import type { Bloc, IdPageFixe, Morceau } from "@/lib/contenu/pagesFixes";
import styles from "./fixes.module.css";

function Texte({ v }: { v: Morceau[] }): ReactNode {
  return v.map((m, i) => {
    switch (m.t) {
      case "texte":
        return m.v;
      case "gras":
        return (
          <strong key={i}>
            <Texte v={m.v} />
          </strong>
        );
      case "italique":
        return <em key={i}>{m.v}</em>;
      case "lien":
        return (
          <a key={i} href={m.href}>
            {m.v}
          </a>
        );
    }
  });
}

function BlocPage({ b }: { b: Bloc }) {
  switch (b.t) {
    case "h2":
      return (
        <h2 id={b.id}>
          <Texte v={b.v} />
        </h2>
      );
    case "h3":
      return (
        <h3>
          <Texte v={b.v} />
        </h3>
      );
    case "p":
      return (
        <p>
          <Texte v={b.v} />
        </p>
      );
    case "ul":
    case "ol": {
      const Liste = b.t;
      return (
        <Liste>
          {b.v.map((l, i) => (
            <li key={i}>
              <Texte v={l} />
            </li>
          ))}
        </Liste>
      );
    }
  }
}

export async function metaPageFixe(id: IdPageFixe, locale: string): Promise<Metadata> {
  const { entete } = pageFixe(id, locale);
  if (!hasLocale(routing.locales, locale)) return { title: entete.titre };
  const href = `/${id}` as const;
  // Pas encore traduite partout : la version française reste la seule adresse de référence.
  const partout = routing.locales.every((l) => pageFixe(id, l).traduite);
  return {
    title: entete.titre,
    description: entete.description,
    alternates: partout ? alternatesTraduites(href, locale) : alternatesOriginale(href, "fr"),
  };
}

/**
 * Une page fixe (CA13.1, planches J6 B3-B9 et F12 D6) : résumé d'abord, sommaire, puis le détail.
 * Dès 900 px, le sommaire passe à gauche et reste à l'écran.
 */
export async function PageFixe({ id, locale }: { id: IdPageFixe; locale: string }) {
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations("Pied");
  const page = pageFixe(id, locale);
  const sommaire = page.blocs.filter((b) => b.t === "h2");
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long" }).format(
    new Date(page.entete.maj),
  );
  return (
    <>
      <EnTetePage
        retour="/"
        libelleRetour={t("accueil")}
        titre={page.entete.titre}
        colonne="sommaire"
      />
      <main className={styles.page}>
        {!page.traduite ? (
          <p className={styles.langue} lang="en">
            {t("pasTraduite")}
          </p>
        ) : null}
        <p className={styles.maj}>{t("maj", { date })}</p>
        {page.entete.alerte ? (
          <p className={styles.alerte} role="note">
            {page.entete.alerte}
          </p>
        ) : null}
        {page.essentiel.length ? (
          <section className={styles.essentiel} aria-labelledby="essentiel">
            <h2 id="essentiel">{t("essentiel")}</h2>
            <ol>
              {page.essentiel.map((e, i) => (
                <li key={i}>
                  <Texte v={e} />
                </li>
              ))}
            </ol>
          </section>
        ) : null}
        {sommaire.length > 1 ? (
          <nav
            aria-label={t("sommaire")}
            className={styles.sommaire}
            data-court={sommaire.length <= 3 || undefined}
          >
            <p>{t("sommaire")}</p>
            <ul>
              {sommaire.map((b) =>
                b.t === "h2" ? (
                  <li key={b.id}>
                    <a href={`#${b.id}`}>
                      <Texte v={b.v} />
                    </a>
                  </li>
                ) : null,
              )}
            </ul>
          </nav>
        ) : null}
        <div className={styles.texte} lang={page.traduite ? undefined : "fr"}>
          {page.blocs.map((b, i) => (
            <BlocPage key={i} b={b} />
          ))}
        </div>
      </main>
      <PiedDePage memePage={`/${id}`} />
    </>
  );
}
