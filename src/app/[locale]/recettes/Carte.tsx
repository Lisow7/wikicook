"use client";

import { useMemo, useRef, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Carre } from "@/components/Etiquette/Carre";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { Icone } from "@/components/Navigation/icones";
import { useHistorique } from "@/lib/appareil/historique";
import {
  choisir,
  combien,
  FILTRES,
  lireDemande,
  nombreDeFiltres,
  SANS_FILTRE,
  TRIS,
  TYPES,
  valeurs,
  type Demande,
  type Filtre,
  type Plat,
  type Tri,
} from "@/lib/domain/carte";
import styles from "./page.module.css";

const PANNEAU = "filtres-recettes";

/** Une recette : ce qui la trie, et sa ligne déjà rendue par le serveur. */
export type LigneDeCarte = Plat & { pasPour: string; ligne: ReactNode };

/**
 * La carte (planche « Toutes les recettes », version A) : les lignes sont rendues par le serveur, ce
 * composant choisit lesquelles montrer et dans quel ordre. Les filtres s'ouvrent dans une feuille en
 * bas du téléphone (`popover` du navigateur) et restent ouverts à gauche sur ordinateur.
 */
export function Carte({
  plats,
  horsTable,
  table,
}: {
  /** Classées par titre. */
  plats: LigneDeCarte[];
  /** « Pas pour votre table », au-dessus des recettes que « ma table » fait descendre. */
  horsTable: string;
  table: ReactNode;
}) {
  const t = useTranslations("Toutes");
  const [garde, garder] = useHistorique("wkRecettes");
  const demande = useMemo(() => lireDemande(garde, plats), [garde, plats]);
  const possibles = useMemo(() => valeurs(plats), [plats]);
  const filtrer = useRef<HTMLButtonElement>(null);
  const titreFiltres = useRef<HTMLHeadingElement>(null);

  const changer = (choix: Partial<Demande>) => garder(JSON.stringify({ ...demande, ...choix }));
  const trouves = choisir(plats, demande);
  const n = nombreDeFiltres(demande);

  const nom = (filtre: Filtre, valeur: string) =>
    filtre === "pays" ? valeur : t(`choix.${filtre}.${valeur}`);
  const region = (pays: string) => plats.find((p) => p.pays.includes(pays))?.id.split("/")[0] ?? "";
  const nombre = (combienDe: number) => (
    <>
      <small aria-hidden="true">{combienDe}</small>
      <span className={etiquette.lecteur}>({t("recettes", { n: combienDe })})</span>
    </>
  );

  return (
    <div className={styles.corps}>
      <div
        id={PANNEAU}
        popover="auto"
        role="group"
        aria-labelledby="titre-filtres"
        className={styles.panneau}
      >
        <h2 id="titre-filtres" ref={titreFiltres} tabIndex={-1}>
          {t("filtrer")}
        </h2>
        {FILTRES.filter((f) => possibles[f].length > 0).map((f) => (
          <div key={f} role="group" aria-labelledby={`filtre-${f}`}>
            <h3 id={`filtre-${f}`}>{t(`filtres.${f}`)}</h3>
            <ul className={etiquette.liste}>
              {possibles[f].map((v) => {
                const pose = demande[f] === v;
                const reste = combien(plats, demande, { [f]: v });
                return (
                  <li key={v}>
                    <button
                      type="button"
                      className={`${etiquette.bouton} ${styles.choix}`}
                      aria-pressed={pose}
                      disabled={!pose && reste === 0}
                      onClick={() => changer({ [f]: pose ? "" : v })}
                    >
                      <Etiquette
                        genre="pratique"
                        picto={f === "pays" ? <Carre region={region(v)} /> : undefined}
                      >
                        {nom(f, v)} {nombre(reste)}
                      </Etiquette>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
        <button
          type="button"
          className={styles.fermer}
          popoverTarget={PANNEAU}
          popoverTargetAction="hide"
          aria-label={t("fermer")}
        >
          ×
        </button>
        <div className={styles.fin}>
          <button
            type="button"
            className={styles.effacer}
            disabled={n === 0}
            onClick={() => {
              changer(SANS_FILTRE);
              // Le bouton s'éteint : le clavier repart du haut des filtres.
              titreFiltres.current?.focus();
            }}
          >
            {t("effacer")}
          </button>
          <button
            type="button"
            className={styles.voir}
            popoverTarget={PANNEAU}
            popoverTargetAction="hide"
          >
            {t("voir", { n: trouves.length })}
          </button>
        </div>
      </div>

      <div>
        <div className={styles.outils}>
          <div role="group" aria-label={t("type")} className={styles.types}>
            {(["", ...TYPES.filter((x) => plats.some((p) => p.type === x))] as const).map((x) => {
              const pose = demande.type === x;
              const reste = combien(plats, demande, { type: x });
              return (
                <button
                  key={x}
                  type="button"
                  className={`${etiquette.bouton} ${styles.choix}`}
                  aria-pressed={pose}
                  disabled={!pose && reste === 0}
                  onClick={() => changer({ type: x })}
                >
                  <Etiquette genre="pratique">
                    {x ? t(`types.${x}`) : t("tout")} {nombre(reste)}
                  </Etiquette>
                </button>
              );
            })}
          </div>
          <div className={styles.barre}>
            <button ref={filtrer} type="button" className={styles.filtrer} popoverTarget={PANNEAU}>
              <Icone nom="reglages" taille={20} />
              {t("filtrer")}
              {n > 0 && (
                <>
                  <b aria-hidden="true">{n}</b>
                  <span className={etiquette.lecteur}>({t("filtresPoses", { n })})</span>
                </>
              )}
            </button>
            <label className={styles.tri}>
              <span className={etiquette.lecteur}>{t("trier")}</span>
              <select
                value={demande.tri}
                onChange={(e) => changer({ tri: e.currentTarget.value as Tri })}
              >
                {TRIS.map((x) => (
                  <option key={x} value={x}>
                    {t(`tris.${x}`)}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className={styles.poses}>
          {FILTRES.filter((f) => demande[f]).map((f) => (
            <button
              key={f}
              type="button"
              className={etiquette.bouton}
              aria-pressed="true"
              aria-label={t("enlever", { nom: nom(f, demande[f]) })}
              onClick={() => {
                changer({ [f]: "" });
                // L'étiquette disparaît : le clavier repart de « Filtrer ».
                filtrer.current?.focus();
              }}
            >
              <Etiquette genre="pratique">
                {nom(f, demande[f])} <span aria-hidden="true">×</span>
              </Etiquette>
            </button>
          ))}
          {table}
        </div>
        <p role="status" className={etiquette.lecteur}>
          {t("recettes", { n: trouves.length })}
        </p>

        {TYPES.map((type) => {
          const section = trouves.filter((p) => p.type === type);
          if (!section.length) return null;
          const evites = new Set(section.flatMap((p) => p.pasPour.split(" ").filter(Boolean)));
          return (
            <section key={type} aria-labelledby={`carte-${type}`} className={styles.section}>
              <h2 id={`carte-${type}`}>
                {t(`types.${type}`)} {nombre(section.length)}
              </h2>
              <ul data-liste-table className={styles.plats}>
                {evites.size > 0 && (
                  <li
                    aria-hidden="true"
                    data-pas-pour={[...evites].join(" ")}
                    className={etiquette.limite}
                  >
                    {horsTable}
                  </li>
                )}
                {section.map((p) => (
                  <li key={p.id} data-pas-pour={p.pasPour}>
                    {p.ligne}
                  </li>
                ))}
              </ul>
            </section>
          );
        })}

        {trouves.length === 0 && (
          <div className={styles.rien}>
            <h2>{t("rienTitre")}</h2>
            <p>{t("rienTexte")}</p>
            <button
              type="button"
              className={styles.voir}
              onClick={() => changer({ ...SANS_FILTRE, type: "" })}
            >
              {t("toutEnlever")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
