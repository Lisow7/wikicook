"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useFormatter, useTranslations } from "next-intl";
import { envoyer } from "@/lib/compte/client";
import styles from "../../modifier/[region]/[slug]/editeur.module.css";
import r from "../a-faire.module.css";
import type { Decisions } from "../useDecisions";

/** Ce que tous les écrans de « Gestion » se partagent. */

const ROUTE = "/api/relecture/gestion";

export type Vue =
  | "contributions"
  | "annonce"
  | "comptes"
  | "compte"
  | "suspendre"
  | "ecrits"
  | "retires"
  | "journal";

interface Outils {
  langue: "fr" | "en";
  decisions: Decisions;
  /** Inscrit une lecture affichée : elle est refaite après chaque décision. */
  inscrire: (relire: () => Promise<boolean>) => () => void;
  aller: (vue: Vue | null, id?: string) => void;
}

export const ContexteGestion = createContext<Outils | null>(null);

export function useGestion(): Outils {
  const outils = useContext(ContexteGestion);
  if (!outils) throw new Error("hors de « Gestion »");
  return outils;
}

/** Un geste, prêt à partir. */
export const geste = (corps: Record<string, unknown>) => (survit: boolean) =>
  envoyer(ROUTE, corps, survit);

type Panne = "indisponible" | "connexion" | "role" | "introuvable";
export type Lecture<T> = { e: "chargement" } | { e: "erreur"; quoi: Panne } | { e: "pret"; lu: T };

const PANNES: Record<number, Panne> = { 401: "connexion", 403: "role", 404: "introuvable" };

async function lire<T>(question: string): Promise<Lecture<T>> {
  try {
    const rep = await fetch(`${ROUTE}?${question}`, {
      credentials: "same-origin",
      cache: "no-store",
    });
    if (!rep.ok) return { e: "erreur", quoi: PANNES[rep.status] ?? "indisponible" };
    return { e: "pret", lu: (await rep.json()) as T };
  } catch {
    return { e: "erreur", quoi: "indisponible" };
  }
}

/** Lit un écran, et le relit en silence après une décision. */
export function useLecture<T>(question: string): Lecture<T> & { reessayer: () => void } {
  const { inscrire } = useGestion();
  const [etat, setEtat] = useState<{ question: string; lecture: Lecture<T> } | null>(null);
  const courante = useRef(question);

  const relire = useCallback(async () => {
    const lecture = await lire<T>(question);
    // Une réponse arrivée après un changement d'écran ne le remplace pas.
    if (courante.current !== question) return true;
    if (lecture.e === "erreur" && lecture.quoi === "indisponible") {
      setEtat((e) =>
        e?.question === question && e.lecture.e === "pret" ? e : { question, lecture },
      );
      return false;
    }
    setEtat({ question, lecture });
    return true;
  }, [question]);

  useEffect(() => {
    courante.current = question;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture au chargement
    void relire();
    return inscrire(relire);
  }, [question, relire, inscrire]);

  const lecture: Lecture<T> = etat?.question === question ? etat.lecture : { e: "chargement" };
  return {
    ...lecture,
    reessayer: () => {
      setEtat(null);
      void relire();
    },
  };
}

/** Chargement, panne, ou l'écran lui-même. */
export function Attendre<T>({
  lecture,
  children,
}: {
  lecture: Lecture<T> & { reessayer: () => void };
  children: (lu: T) => ReactNode;
}) {
  const t = useTranslations("Gestion");
  if (lecture.e === "pret") return children(lecture.lu);
  if (lecture.e === "chargement")
    return (
      <div aria-busy="true">
        <p className={r.meta}>{t("chargement")}</p>
        {[1, 2, 3].map((n) => (
          <div key={n} className={r.attente} aria-hidden="true">
            <i />
            <i />
          </div>
        ))}
      </div>
    );
  return (
    <div role="alert">
      {lecture.quoi === "indisponible" ? (
        <>
          <h2 className={r.titre}>{t("panneTitre")}</h2>
          <p className={styles.sous}>{t("panneTexte")}</p>
          <div className={r.boutons}>
            <button type="button" className={r.plein} onClick={lecture.reessayer}>
              {t("reessayer")}
            </button>
          </div>
        </>
      ) : (
        <p className={styles.alerte}>{t(lecture.quoi)}</p>
      )}
    </div>
  );
}

/** Le titre d'un écran reçoit le focus : la lecture reprend là. */
export function Titre({ children }: { children: ReactNode }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => titre.current?.focus({ preventScroll: true }), []);
  return (
    <h2 ref={titre} className={r.titre} data-tete tabIndex={-1}>
      {children}
    </h2>
  );
}

export function useDates() {
  const t = useTranslations("Gestion");
  const format = useFormatter();
  // L'année seulement quand elle n'est pas celle d'aujourd'hui.
  const jour = (quand: string) => {
    const date = new Date(quand);
    const cetteAnnee = date.getFullYear() === new Date().getFullYear();
    return format.dateTime(date, {
      day: "numeric",
      month: "short",
      ...(cetteAnnee ? {} : { year: "numeric" }),
    });
  };
  const jusque = (fin: string | null) =>
    fin
      ? t("fin.jusque", { date: format.dateTime(new Date(fin), { dateStyle: "long" }) })
      : t("fin.sans");
  return { jour, jusque };
}
