import { getTranslations } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { Picto } from "@/components/Etiquette/pictos";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import type { Categorie, Entree } from "@/lib/contenu/lexique";
import { bilanEntree } from "@/lib/data/etiquettes";
import { entreesDe } from "@/lib/data/lexique";
import { REGIMES } from "@/lib/domain/etiquettes";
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
  const entrees = entreesDe(categorie);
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
                  <Signes e={e} />
                </Link>
              </li>
            );
          })}
        </ul>
        {locale !== "fr" && <p className={styles.meta}>{t("enFrancais")}</p>}
      </Cadre>
    </>
  );
}

/**
 * Les allergènes d'un mot, au bout de sa ligne : le dessin seul, gris pour des traces possibles. Le
 * nom s'écrit en rouge quand « ma table » l'évite.
 */
async function Signes({ e }: { e: Entree }) {
  const t = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  const { contient, traces, refuse } = bilanEntree(e);
  const signes = [
    ...contient.map((a) => ({ ...a, genre: "contient" })),
    ...traces.map((a) => ({ ...a, genre: "traces" })),
  ];
  const regimes = REGIMES.filter((r) => refuse[r].length > 0);
  if (!signes.length && !regimes.length) return null;
  return (
    <span className={liste.signes}>
      {signes.map(({ allergene, genre }) => {
        const nom = tl(`allergene.${allergene}`);
        const lu =
          genre === "traces"
            ? t("tracesDe", { allergene: nom.toLocaleLowerCase() })
            : t("contientListe", { liste: nom.toLocaleLowerCase() });
        return (
          <span key={allergene} data-pas-pour={allergene} data-genre={genre} title={lu}>
            <Picto nom={allergene} taille={22} />
            <span className={etiquette.lecteur}>{lu}</span>
            <span aria-hidden="true" className={etiquette.siEvite}>
              {genre === "traces" ? lu : nom}
            </span>
          </span>
        );
      })}
      {regimes.map((r) => (
        <span key={r} data-pas-pour={r}>
          <span className={etiquette.siEvite}>{t(`refuseCourt.${r}`)}</span>
        </span>
      ))}
    </span>
  );
}
