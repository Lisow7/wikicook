import { use } from "react";
import { notFound } from "next/navigation";
import { useTranslations } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { Bouton, Champ, Ligne, Lignes, Onglets } from "@/components";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { Picto } from "@/components/Etiquette/pictos";
import { Verifiee } from "@/components/Etiquette/Verifiee";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { PucesDemo } from "./PucesDemo";
import styles from "./page.module.css";

/**
 * Vitrine du système de design : sert aux tests (axe, Lighthouse) et à la relecture visuelle.
 * Jamais publiée en production.
 */
export default function Composants({ params }: PageProps<"/[locale]/composants">) {
  if (process.env.NEXT_PUBLIC_VERCEL_ENV === "production") notFound();
  const { locale } = use(params);
  setRequestLocale(locale);
  const t = useTranslations("Composants");
  const te = useTranslations("Etiquettes");
  const tl = useTranslations("Lexique");

  return (
    <main className={styles.page}>
      <h1>{t("titre")}</h1>

      <section aria-labelledby="t-boutons">
        <h2 id="t-boutons">{t("boutons")}</h2>
        <div className={styles.rangee}>
          <Bouton variante="principal" pleineLargeur>
            {t("commencer")}
          </Bouton>
          <Bouton variante="plein">{t("voir")}</Bouton>
          <Bouton>{t("ajouter")}</Bouton>
          <Bouton variante="discret">{t("annuler")}</Bouton>
          <Bouton disabled>{t("indisponible")}</Bouton>
        </div>
      </section>

      <section aria-labelledby="t-puces">
        <h2 id="t-puces">{t("puces")}</h2>
        <PucesDemo
          libelle={t("filtres")}
          puces={[t("vegetarien"), t("sansLactose"), t("moinsDe30")]}
          retirable={{ texte: t("sansGluten"), libelle: t("retirerFiltre") }}
          action={t("ajouterFiltre")}
        />
      </section>

      <section aria-labelledby="t-etiquettes">
        <h2 id="t-etiquettes">{t("etiquettes")}</h2>
        <ul className={etiquette.liste}>
          {ALLERGENES.map((a) => (
            <li key={a}>
              <Etiquette genre="contient" picto={<Picto nom={a} />}>
                {tl(`allergene.${a}`)}
              </Etiquette>
            </li>
          ))}
          <li>
            <Etiquette genre="traces" picto={<Picto nom="celeri" />}>
              {tl("allergene.celeri")}
            </Etiquette>
          </li>
          <li>
            <Etiquette genre="eviter" picto={<Picto nom="gluten" />}>
              {tl("allergene.gluten")}
            </Etiquette>
          </li>
          <li>
            <Etiquette genre="regime" picto={<Picto nom="feuille" />}>
              {te("vegan")}
            </Etiquette>
          </li>
          <li>
            <Etiquette genre="attention" picto={<Picto nom="piment" />}>
              {te("attentions.piment")}
            </Etiquette>
          </li>
          <li>
            <Etiquette genre="pratique" picto={<Picto nom="gel" />}>
              {te("congele.mois", { n: 3 })}
            </Etiquette>
          </li>
        </ul>
        <div style={{ position: "relative" }}>
          <Verifiee le="2027-01-05T09:00:00Z" />
        </div>
      </section>

      <section aria-labelledby="t-champs">
        <h2 id="t-champs">{t("champs")}</h2>
        <form className={styles.colonne}>
          <Champ libelle={t("personnes")} aide={t("personnesAide")} inputMode="numeric" />
          <Champ libelle={t("courriel")} type="email" erreur={t("courrielErreur")} />
          <Champ libelle={t("titreFiche")} defaultValue={t("titreValeur")} modifie={t("modifie")} />
          <Champ multiligne libelle={t("motif")} aide={t("motifAide")} required />
        </form>
      </section>

      <section aria-labelledby="t-onglets">
        <h2 id="t-onglets">{t("onglets")}</h2>
        <Onglets
          libelle={t("recette")}
          onglets={[
            {
              id: "ingredients",
              titre: t("ingredients"),
              nombre: 9,
              contenu: <p>{t("ingredientsTexte")}</p>,
            },
            { id: "etapes", titre: t("etapes"), nombre: 7, contenu: <p>{t("etapesTexte")}</p> },
          ]}
        />
      </section>

      <section aria-labelledby="t-lignes">
        <h2 id="t-lignes">{t("lignes")}</h2>
        <Lignes>
          <Ligne
            href="/"
            titre={t("dal")}
            detail={t("dalDetail")}
            region="asie-du-sud"
            etoiles={{ valeur: 4, libelle: t("etoiles4") }}
            note={t("noteDal")}
          />
          <Ligne href="/" titre={t("asa")} detail={t("asaDetail")} />
        </Lignes>
      </section>
    </main>
  );
}
