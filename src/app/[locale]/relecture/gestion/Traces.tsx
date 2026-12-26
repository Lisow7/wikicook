"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import styles from "../../modifier/[region]/[slug]/editeur.module.css";
import r from "../a-faire.module.css";
import { Attendre, geste, Titre, useDates, useGestion, useLecture } from "./outils";
import type { LigneDuJournal, Retire } from "./types";

/** Ce qui n'est plus visible, et le journal de tout ce qui a été décidé. */

export function Retires() {
  const t = useTranslations("Gestion.retires");
  const tm = useTranslations("Motifs");
  const { decisions } = useGestion();
  const { jour } = useDates();
  const lecture = useLecture<Retire[]>("vue=retires");

  return (
    <Attendre lecture={lecture}>
      {(tout) => {
        const liste = tout.filter((x) => !decisions.caches.has(`remettre:${x.id}`));
        if (liste.length === 0)
          return (
            <>
              <Titre>{t("rien")}</Titre>
              <p className={styles.sous}>{t("rienTexte")}</p>
            </>
          );
        return (
          <ul className={r.lignes}>
            {liste.map((x) => {
              const nom =
                x.genre === "version"
                  ? t("version", { titre: x.titre, numero: x.numero ?? 0 })
                  : x.titre;
              return (
                <li key={x.id} className={r.rangee}>
                  <span>
                    <strong>{nom}</strong>
                    <small className={r.meta}>
                      {jour(x.le)} · {tm(x.motif)}
                    </small>
                  </span>
                  <button
                    type="button"
                    className={r.contour}
                    aria-label={t("remettreNom", { nom })}
                    onClick={() =>
                      decisions.decider({
                        id: `remettre:${x.id}`,
                        texte:
                          x.genre === "version"
                            ? t("versionRemise", { numero: x.numero ?? 0 })
                            : t("recetteRemise"),
                        envoyer: geste(
                          x.genre === "version"
                            ? { action: "demasquer", version: x.id }
                            : { action: "remettre", recette: x.id },
                        ),
                      })
                    }
                  >
                    {t("remettre")}
                  </button>
                </li>
              );
            })}
          </ul>
        );
      }}
    </Attendre>
  );
}

/** Les décisions les plus récentes ; chaque page de 50 lignes s'ajoute sous la précédente. */
const PAR_PAGE = 50;

export function Journal() {
  const [depuis, setDepuis] = useState<(number | null)[]>([null]);
  return (
    <>
      {depuis.map((avant, i) => (
        <PageDuJournal
          key={avant ?? "debut"}
          avant={avant}
          suite={i === depuis.length - 1 ? (id) => setDepuis((d) => [...d, id]) : undefined}
        />
      ))}
    </>
  );
}

function PageDuJournal({ avant, suite }: { avant: number | null; suite?: (id: number) => void }) {
  const t = useTranslations("Gestion.journal");
  const tg = useTranslations("Gestion");
  const tm = useTranslations("Motifs");
  const { jour } = useDates();
  const lecture = useLecture<LigneDuJournal[]>(`vue=journal${avant ? `&avant=${avant}` : ""}`);

  const quoi = (l: LigneDuJournal) => {
    const etat = String(l.details?.etat ?? "");
    return t.has(`actions.${l.action}`)
      ? t(`actions.${l.action}`, {
          etat: tg.has(`etats.${etat}.titre`) ? tg(`etats.${etat}.titre`).toLowerCase() : etat,
        })
      : l.action;
  };
  const detail = (l: LigneDuJournal) => {
    const { motif, texte, nom } = l.details ?? {};
    return [
      jour(l.le),
      l.acteur,
      l.cible?.replace(/-/g, " "),
      typeof motif === "string" && tm.has(motif) ? tm(motif) : null,
      typeof texte === "string" ? texte : null,
      typeof nom === "string" ? nom : null,
    ]
      .filter(Boolean)
      .join(" · ");
  };

  return (
    <Attendre lecture={lecture}>
      {(lignes) => {
        const derniere = lignes.at(-1);
        if (!derniere) return avant ? null : <p className={styles.sous}>{t("rien")}</p>;
        return (
          <>
            <ul className={r.lignes}>
              {lignes.map((l) => (
                <li key={l.id} className={r.rangee}>
                  <span>
                    <strong>{quoi(l)}</strong>
                    <small className={r.meta}>{detail(l)}</small>
                  </span>
                </li>
              ))}
            </ul>
            {suite && lignes.length === PAR_PAGE ? (
              <button type="button" className={r.lien} onClick={() => suite(derniere.id)}>
                {t("suite")}
              </button>
            ) : null}
          </>
        );
      }}
    </Attendre>
  );
}
