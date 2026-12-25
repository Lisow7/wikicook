import { getTranslations } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import { Signes } from "@/components/Etiquette/Signes";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Categorie } from "@/lib/contenu/lexique";
import { bilanEntree } from "@/lib/data/etiquettes";
import { entreesDe } from "@/lib/data/lexique";
import { nomsDuMot } from "@/lib/domain/mot";
import styles from "../lexique.module.css";
import { Cadre } from "./Cadre";
import liste from "./PageCategorie.module.css";

/** En dessous, la liste tient sur un écran : les lettres ne servent à rien. */
const ASSEZ_POUR_DES_LETTRES = 12;

/** Initiale d'un nom pour le classement A à Z (« Œ » → « O », « É » → « E »). */
function initiale(nom: string): string {
  return nom
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/^Œ/i, "O")
    .charAt(0)
    .toUpperCase();
}

/** Une catégorie (planche F16, C2) : une ligne par mot, sans définition. */
export async function PageCategorie({
  categorie,
  locale,
}: {
  categorie: Categorie;
  locale: Locale;
}) {
  const t = await getTranslations("Lexique");
  const entrees = entreesDe(categorie, locale);
  /** Le premier mot de chaque lettre, où mène la rangée de lettres. */
  const premiers = new Map<string, string>();
  for (const e of entrees) {
    const lettre = initiale(e.nom);
    if (!premiers.has(lettre)) premiers.set(lettre, e.slug);
  }

  return (
    <>
      <EnTete actif="lexique" retour={{ href: "/lexique", nom: t("titre") }} />
      <Cadre categorie={categorie}>
        <h1 className={`${styles.titre} ${liste.titre}`}>{t(`categories.${categorie}`)}</h1>
        {entrees.length === 0 && <p className={styles.accroche}>{t("categorieVide")}</p>}
        {entrees.length > ASSEZ_POUR_DES_LETTRES && (
          <nav aria-label={t("lettres")}>
            <ul className={liste.lettres}>
              {[...premiers.keys()].map((l) => (
                <li key={l}>
                  <a href={`#lettre-${l}`}>{l}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <ul className={liste.mots}>
          {entrees.map((e) => {
            const lettre = initiale(e.nom);
            const autre = nomsDuMot(e.autres_noms).ligne[0];
            return (
              <li
                key={e.slug}
                id={premiers.get(lettre) === e.slug ? `lettre-${lettre}` : undefined}
              >
                <Link
                  prefetch={false}
                  href={{ pathname: "/lexique/[slug]", params: { slug: e.slug } }}
                >
                  <strong lang={e.langue}>{e.nom}</strong> {autre && <small>{autre}</small>}{" "}
                  <Signes bilan={bilanEntree(e)} />
                </Link>
              </li>
            );
          })}
        </ul>
        {entrees.some((e) => e.langue !== locale) && (
          <p className={styles.meta}>{t("enFrancais")}</p>
        )}
      </Cadre>
    </>
  );
}
