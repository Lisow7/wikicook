"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { getPathname } from "@/i18n/navigation";
import { envoyer } from "@/lib/compte/client";
import { MOTIFS_RETRAIT, type MotifRetrait } from "@/lib/domain/gestion";
import styles from "../modifier/[region]/[slug]/editeur.module.css";
import r from "./a-faire.module.css";
import { clore, Feuille } from "./Feuille";
import type { Decision } from "./useDecisions";

/**
 * « Agir » (planche « Garder la main ») : masquer une version, retirer la recette ou agir sur le
 * compte, du plus léger au plus fort. Réservé à l'administrateur, revérifié en base.
 */

const ROUTE = "/api/relecture/gestion";

interface Cible {
  recette: string;
  titre: string;
  retiree: boolean;
  version: string;
  numero: number;
  en_ligne: boolean;
  masquable: boolean;
  auteur: string | null;
  pseudo: string | null;
}

export const adresseGestion = (langue: "fr" | "en", question: Record<string, string>) =>
  `${getPathname({ locale: langue, href: "/relecture/gestion" })}?${new URLSearchParams(question)}`;

export function Agir({
  langue,
  fiche,
  version,
  signalement,
  decider,
  fermer,
}: {
  langue: "fr" | "en";
  fiche: { region: string; slug: string };
  /** Sans version : celle qui est en ligne. */
  version?: string;
  /** Le signalement qui y mène : il se règle avec le geste. */
  signalement?: string;
  decider: (d: Decision) => void;
  fermer: () => void;
}) {
  const t = useTranslations("Gestion");
  const [cible, setCible] = useState<Cible | "erreur" | "absente" | null>(null);
  const [quoi, setQuoi] = useState<"masquer" | "retirer" | null>(null);

  useEffect(() => {
    const question = new URLSearchParams({
      vue: "cible",
      fiche: `${fiche.region}/${fiche.slug}`,
      ...(version ? { version } : {}),
    });
    const arret = new AbortController();
    fetch(`${ROUTE}?${question}`, {
      credentials: "same-origin",
      cache: "no-store",
      signal: arret.signal,
    })
      .then(async (rep) =>
        setCible(
          rep.ok ? ((await rep.json()) as Cible) : rep.status === 404 ? "absente" : "erreur",
        ),
      )
      .catch(() => {
        if (!arret.signal.aborted) setCible("erreur");
      });
    return () => arret.abort();
  }, [fiche.region, fiche.slug, version]);

  const c = cible !== null && typeof cible === "object" ? cible : null;

  function choisir(motif: MotifRetrait) {
    if (!c || !quoi) return;
    const corps =
      quoi === "masquer"
        ? { action: "masquer", version: c.version }
        : { action: "retirer", recette: c.recette };
    fermer();
    decider({
      // Depuis « À faire », c'est la ligne du signalement qui disparaît.
      id: signalement ?? `${quoi}:${quoi === "masquer" ? c.version : c.recette}`,
      texte:
        quoi === "retirer"
          ? t("agir.recetteRetiree")
          : t(c.en_ligne ? "agir.masqueeEnLigne" : "agir.masquee", { numero: c.numero }),
      envoyer: (survit) =>
        envoyer(ROUTE, { ...corps, motif, ...(signalement ? { signalement } : {}) }, survit),
    });
  }

  return (
    <Feuille
      titre={
        quoi === "masquer"
          ? t("agir.masquerParce", { numero: c?.numero ?? 0 })
          : quoi === "retirer"
            ? t("agir.retirerParce")
            : t("agir.titre")
      }
      aide={quoi ? t(`agir.${quoi}Aide`) : undefined}
      fermer={fermer}
    >
      {cible === null ? (
        <p className={styles.chargement} aria-busy="true">
          {t("chargement")}
        </p>
      ) : c === null ? (
        <p className={styles.alerte} role="alert">
          {t(cible === "absente" ? "agir.absente" : "agir.panne")}
        </p>
      ) : quoi ? (
        <ul className={r.raisons}>
          {MOTIFS_RETRAIT.map((m) => (
            <li key={m}>
              <button type="button" onClick={() => choisir(m)}>
                <strong>{t(`retraits.${m}.titre`)}</strong>
                {t.has(`retraits.${m}.texte`) ? <span>{t(`retraits.${m}.texte`)}</span> : null}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <>
          <ul className={r.raisons}>
            {c.masquable && !c.retiree ? (
              <li>
                <button type="button" onClick={() => setQuoi("masquer")}>
                  <strong>{t("agir.masquer")}</strong>
                  <span>{t(c.en_ligne ? "agir.masquerTexte" : "agir.masquerAncienne")}</span>
                </button>
              </li>
            ) : null}
            {c.retiree ? null : (
              <li>
                <button type="button" onClick={() => setQuoi("retirer")}>
                  <strong>{t("agir.retirer")}</strong>
                  <span>{t("agir.retirerTexte")}</span>
                </button>
              </li>
            )}
            {c.auteur && c.pseudo ? (
              <li>
                {/* Un chargement complet : « Gestion » a ses propres règles de sécurité. */}
                <a href={adresseGestion(langue, { vue: "compte", id: c.auteur })}>
                  <strong>{t("agir.compte", { nom: c.pseudo })}</strong>
                  <span>{t("agir.compteTexte")}</span>
                </a>
              </li>
            ) : null}
          </ul>
          {c.retiree ? (
            <p className={styles.aide}>{t("agir.retiree")}</p>
          ) : c.masquable ? null : (
            <p className={styles.aide}>{t(c.en_ligne ? "agir.seule" : "agir.dejaMasquee")}</p>
          )}
        </>
      )}
      <div className={r.boutons}>
        <button type="button" className={r.contour} onClick={clore}>
          {t("agir.fermer")}
        </button>
      </div>
    </Feuille>
  );
}
