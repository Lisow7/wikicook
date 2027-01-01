"use client";

import NextLink from "next/link";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Bouton } from "@/components/Bouton/Bouton";
import { Guet } from "@/components/Guet/Guet";
import { Onglets } from "@/components/Onglets/Onglets";
import {
  choisirPersonnes,
  choixPersonnes,
  lirePersonnes,
  PERSONNES_MAX,
  PERSONNES_MIN,
  retenirPersonnes,
} from "@/lib/appareil/table";
import {
  couperGuet,
  doseAffichee,
  enToutesLettres,
  segmenterEtape,
  type LangueFiche,
} from "@/lib/domain/doses";
import { avertirTemps, ecrireMinutes } from "@/lib/domain/portions";
import type { Fiche } from "@/lib/contenu/schema";
import styles from "./CorpsRecette.module.css";
import { useFiche } from "./Vivante";

/** Ce dont la partie interactive a besoin : rien de plus ne part vers le navigateur. */
export type DonneesCorps = Pick<Fiche, "portions" | "ingredients" | "temps"> & {
  /** « région/slug ». */
  id: string;
  langue: LangueFiche;
};

/** L'entrée du lexique de chaque ingrédient (par `id`) et ses remplacements (CA5.4, CA6.2). */
export type LiensLexique = Record<
  string,
  {
    /** Calculée par le serveur : la table des adresses du site n'a pas à venir jusqu'ici. */
    adresse: string;
    nom: string;
    /** « Remplacer l’ail ». */
    titre: string;
    pour?: string;
    options: { texte: string; dose?: string; effet: string }[];
    /** Ses allergènes, dessinés par le serveur. */
    allergenes?: ReactNode;
  }
>;

/**
 * Ingrédients, étapes et astuces (CA1.2 à CA1.5) avec le nombre de personnes (CA2.2).
 * Le calcul part toujours des quantités d'origine ; la table est lue sur l'appareil après l'affichage,
 * pour que la page reste statique et identique pour tous.
 */
export function CorpsRecette({
  fiche,
  lexique,
  materiel,
  astuces,
}: {
  fiche: DonneesCorps;
  lexique: LiensLexique;
  /** Sous les ingrédients, rendu par le serveur. */
  materiel: ReactNode;
  /** Troisième onglet, rendu par le serveur. */
  astuces: ReactNode;
}) {
  const t = useTranslations("Recette");
  const { choix, personnes, changerPersonnes } = useFiche();
  const [table, setTable] = useState<number | null>(null);
  const [retenue, setRetenue] = useState(false);

  useEffect(() => {
    let actif = true;
    void lirePersonnes().then((p) => {
      if (!actif) return;
      setTable(p);
      const n = choixPersonnes(fiche.id) ?? p;
      if (n !== null) changerPersonnes(n);
    });
    return () => {
      actif = false;
    };
  }, [changerPersonnes, fiche.id]);

  const facteur = personnes / fiche.portions;
  const parId = useMemo(
    () => new Map(fiche.ingredients.flatMap((g) => g.liste.map((i) => [i.id, i] as const))),
    [fiche.ingredients],
  );

  function changer(delta: number) {
    setRetenue(false);
    const n = Math.min(PERSONNES_MAX, Math.max(PERSONNES_MIN, personnes + delta));
    changerPersonnes(n);
    choisirPersonnes(fiche.id, n);
  }

  async function retenir() {
    if (await retenirPersonnes(personnes)) {
      setTable(personnes);
      setRetenue(true);
    }
  }

  // Numéro de la première étape de chaque temps : la numérotation continue d'un temps à l'autre.
  const debuts = fiche.temps.map((_, i) =>
    fiche.temps.slice(0, i).reduce((n, tps) => n + tps.etapes.length, 1),
  );

  const allumes = choix?.ids.length ? choix.ids : null;

  const ingredients = (
    <>
      <div className={styles.portions}>
        <h2 className={styles.titreColonne}>{t("ingredients")}</h2>
        <span className={styles.combien} aria-hidden="true">
          {t("pourPersonnes", { n: personnes })}
        </span>
        <div className={styles.compteur} role="group" aria-label={t("combien")}>
          <button
            type="button"
            className={styles.pas}
            onClick={() => changer(-1)}
            disabled={personnes <= PERSONNES_MIN}
            aria-label={t("moins")}
          >
            −
          </button>
          <output className={styles.nombre} aria-live="polite">
            <span aria-hidden="true">{personnes}</span>
            <span className={styles.lecteur}>{t("pourPersonnes", { n: personnes })}</span>
          </output>
          <button
            type="button"
            className={styles.pas}
            onClick={() => changer(1)}
            disabled={personnes >= PERSONNES_MAX}
            aria-label={t("plus")}
          >
            +
          </button>
        </div>
      </div>
      <div className={styles.infoPortions} aria-live="polite">
        {table === personnes && personnes !== fiche.portions && !retenue && (
          <p>{t("adapteTable")}</p>
        )}
        {retenue && <p>{t("tableRetenue")}</p>}
        {personnes !== (table ?? fiche.portions) && (
          <Bouton variante="discret" onClick={() => void retenir()}>
            {t("retenirTable", { n: personnes })}
          </Bouton>
        )}
        {avertirTemps(facteur) && <p className={styles.avertissement}>{t("avertissementTemps")}</p>}
      </div>
      {fiche.ingredients.map((g) => (
        <section key={g.groupe} aria-labelledby={`groupe-${g.liste[0]?.id}`}>
          <h3 id={`groupe-${g.liste[0]?.id}`} className={styles.groupe} lang={fiche.langue}>
            {g.groupe}
          </h3>
          <ul className={styles.ingredients} lang={fiche.langue}>
            {g.liste.map((i) => {
              const d = doseAffichee(i, facteur, fiche.langue);
              const lue = enToutesLettres(d.quantite);
              return (
                <li
                  key={i.id}
                  className={styles.ingredient}
                  data-cause={allumes?.includes(i.id) || undefined}
                  data-efface={(allumes && !allumes.includes(i.id)) || undefined}
                >
                  <span className={styles.quantite}>
                    {lue === d.quantite ? (
                      lue
                    ) : (
                      <>
                        <span aria-hidden="true">{d.quantite}</span>
                        <span className={styles.lecteur}>{lue}</span>
                      </>
                    )}
                  </span>
                  <span>
                    {lexique[i.id] ? (
                      <NextLink
                        href={lexique[i.id]!.adresse}
                        prefetch={false}
                        className={styles.lienMot}
                      >
                        {d.nom}
                      </NextLink>
                    ) : (
                      d.nom
                    )}
                    {i.detail && <span className={styles.detail}> · {i.detail}</span>}
                    {(d.aGouter || i.facultatif) && (
                      <span className={styles.mention}>
                        {[d.aGouter && t("aGouter"), i.facultatif && t("facultatif")]
                          .filter(Boolean)
                          .join(" · ")}
                      </span>
                    )}
                  </span>
                  <span className={styles.droite}>
                    {lexique[i.id]?.allergenes}
                    {lexique[i.id]?.options.length ? (
                      <FeuilleRemplacer id={`remplacer-${i.id}`} mot={lexique[i.id]!} />
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      {materiel}
    </>
  );

  const etapes = (
    <>
      <h2 className={styles.titreColonne}>{t("etapes")}</h2>
      {fiche.temps.map((tps, ti) => {
        const debut = debuts[ti] ?? 1;
        return (
          <section key={tps.titre} aria-labelledby={`temps-${ti + 1}`}>
            <h3 id={`temps-${ti + 1}`} className={styles.temps}>
              <span lang={fiche.langue}>{t("temps", { n: ti + 1, titre: tps.titre })}</span>
              <span className={styles.duree}>{ecrireMinutes(tps.duree_min)}</span>
            </h3>
            <ol className={styles.etapes} start={debut} lang={fiche.langue}>
              {tps.etapes.map((e, ei) => {
                const numero = debut + ei;
                const segments = segmenterEtape(e.texte, parId, facteur, fiche.langue);
                const guet = couperGuet(segments);
                const aGouter = segments.flatMap((s) =>
                  s.type === "dose" && s.aGouter ? [parId.get(s.id)?.nom ?? s.id] : [],
                );
                return (
                  <li key={numero} id={`etape-${numero}`} className={styles.etape}>
                    <span className={styles.numero} aria-hidden="true">
                      {numero}
                    </span>
                    <span>
                      {segments.map((s, k) =>
                        s.type === "dose" ? <strong key={k}>{s.valeur}</strong> : s.valeur,
                      )}
                      {guet && <Guet>{guet}</Guet>}
                      {e.note && <span className={styles.note}>{e.note}</span>}
                      {aGouter.length > 0 && (
                        <span className={styles.note}>
                          {t("aGouterListe", { liste: aGouter.join(", ") })}
                        </span>
                      )}
                    </span>
                    <span className={styles.duree}>
                      {e.duree_min !== undefined && ecrireMinutes(e.duree_min)}
                    </span>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
    </>
  );

  return (
    <div className={styles.corps}>
      <Onglets
        libelle={t("recette")}
        colonnes
        onglets={[
          { id: "ingredients", titre: t("ingredients"), contenu: ingredients },
          { id: "etapes", titre: t("etapes"), contenu: etapes },
          { id: "astuces", titre: t("astuces"), contenu: astuces },
        ]}
      />
    </div>
  );
}

/**
 * « Remplacer », depuis la fiche (planche J3, C3) : une feuille en bas de l'écran, ouverte par le
 * navigateur lui-même (attribut `popover`) : aucun code de plus, Échap et le clic dehors la ferment.
 */
function FeuilleRemplacer({ id, mot }: { id: string; mot: LiensLexique[string] }) {
  const t = useTranslations("Recette");
  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        className={styles.remplacerBouton}
        aria-label={mot.titre}
      >
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <path d="M4 8h15l-4-4M20 16H5l4 4" />
        </svg>
        {t("remplacerCourt")}
      </button>
      <div
        id={id}
        popover="auto"
        role="dialog"
        aria-labelledby={`${id}-titre`}
        className={styles.feuille}
      >
        <p className={styles.feuilleSurTitre}>
          {mot.pour ? t("remplacerPour", { dose: mot.pour }) : t("remplacerCourt")}
        </p>
        <h4 id={`${id}-titre`} className={styles.feuilleTitre}>
          {mot.nom}
        </h4>
        <ul className={styles.feuilleOptions}>
          {mot.options.map((o) => (
            <li key={o.texte}>
              <strong>{o.texte}</strong>
              {o.dose && <span className={styles.feuilleDose}>{o.dose}</span>}
              <span>{o.effet}</span>
            </li>
          ))}
        </ul>
        <p className={styles.feuilleNote}>
          {t("dosesInchangees")}{" "}
          <NextLink href={mot.adresse} prefetch={false}>
            {t("ficheMot", { nom: mot.nom })}
          </NextLink>
        </p>
        <button
          type="button"
          popoverTarget={id}
          popoverTargetAction="hide"
          className={styles.feuilleFermer}
        >
          {t("fermer")}
        </button>
      </div>
    </>
  );
}
