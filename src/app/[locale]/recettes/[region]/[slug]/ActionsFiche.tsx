"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { signalerNouveau } from "@/lib/appareil/pastille";
import {
  ecouter,
  lireCarnet,
  modifier,
  poser,
  valeur,
  vivants,
  type Carnet,
  type IngredientCourses,
  type RecetteCourses,
} from "@/lib/appareil/carnet";
import styles from "./ActionsFiche.module.css";
import { useFiche } from "./Vivante";

type Props = {
  region: string;
  slug: string;
  titre: string;
  langue: "fr" | "en";
  portions: number;
  ingredients: IngredientCourses[];
  /** Les liens de « Plus » (modifier, signaler, historique, sources), rendus par le serveur. */
  children: ReactNode;
};

type Message = { texte: string; annuler?: () => void; voir?: boolean };

/** Identifiant court et aléatoire d'une nouvelle collection. */
const nouvelId = () => Math.random().toString(36).slice(2, 10);

const PLUS = "plus-actions";

function Icone({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width="22"
      height="22"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const panier = (
  <Icone>
    <path d="M4 7h16l-1.5 11h-13zM9 7V5h6v2" />
  </Icone>
);

/**
 * Les actions de la fiche (planche F16, B1, B4 et D5) : Garder, Partager et « Plus » dans l'en-tête
 * du téléphone ; à côté de « Cuisiner » dès 600 px, avec « Aux courses ». Les actions rares sont
 * dans « Plus », une feuille ouverte par le navigateur (`popover`).
 * Tout marche sans compte et reste sur l'appareil (planche J4). Toucher « Gardée » une 2e fois ouvre
 * « Ranger / Retirer » : un favori ne s'enlève jamais par erreur.
 */
export function ActionsFiche({
  region,
  slug,
  titre,
  langue,
  portions,
  ingredients,
  children,
}: Props) {
  const t = useTranslations("Carnet");
  const tr = useTranslations("Recette");
  const { personnes } = useFiche();
  const id = `${region}/${slug}`;
  const [carnet, setCarnet] = useState<Carnet | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [nom, setNom] = useState("");
  const feuille = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    let actif = true;
    void lireCarnet().then((c) => actif && setCarnet(c));
    const arreter = ecouter(setCarnet);
    return () => {
      actif = false;
      arreter();
    };
  }, []);

  useEffect(() => {
    if (!message) return;
    const minuterie = setTimeout(() => setMessage(null), 6000);
    return () => clearTimeout(minuterie);
  }, [message]);

  useEffect(() => {
    // Les <details> fermés ne s'impriment pas : on les ouvre juste avant l'impression.
    const ouvrir = () => document.querySelectorAll("details").forEach((d) => (d.open = true));
    window.addEventListener("beforeprint", ouvrir);
    return () => window.removeEventListener("beforeprint", ouvrir);
  }, []);

  const fermerPlus = () => document.getElementById(PLUS)?.hidePopover();

  async function partager() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: titre, url });
        return;
      } catch (e) {
        // Partage annulé par la personne : rien à signaler.
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage({ texte: tr("lienCopie") });
    } catch {
      setMessage({ texte: tr("partageImpossible") });
    }
  }

  const gardee = carnet ? valeur(carnet, "favori", id) !== null : false;
  const collections = carnet
    ? vivants(carnet, "collection").sort((a, b) => a[1].nom.localeCompare(b[1].nom, langue))
    : [];

  async function garder() {
    if (gardee) {
      feuille.current?.showModal();
      return;
    }
    await modifier((c, maintenant) =>
      poser(c, "favori", id, { titre, region, slug, ajouteLe: maintenant }, maintenant),
    );
    signalerNouveau();
    setMessage({
      texte: t("gardee"),
      annuler: () => void modifier((c, m) => poser(c, "favori", id, null, m)),
    });
  }

  async function retirer() {
    const avant = carnet ? valeur(carnet, "favori", id) : null;
    feuille.current?.close();
    await modifier((c, m) => poser(c, "favori", id, null, m));
    setMessage({
      texte: t("retiree"),
      annuler: avant ? () => void modifier((c, m) => poser(c, "favori", id, avant, m)) : undefined,
    });
  }

  async function auxCourses() {
    fermerPlus();
    const avant = carnet ? valeur(carnet, "courses", id) : null;
    const recette: RecetteCourses = {
      titre,
      region,
      slug,
      langue,
      portions,
      personnes,
      ingredients,
    };
    await modifier((c, m) => poser(c, "courses", id, recette, m));
    signalerNouveau();
    setMessage({
      texte: t(avant ? "coursesMisesAJour" : "coursesAjoutees", { n: personnes }),
      voir: true,
      annuler: () => void modifier((c, m) => poser(c, "courses", id, avant, m)),
    });
  }

  function ranger(cle: string, dedans: boolean) {
    void modifier((c, m) => {
      const col = valeur(c, "collection", cle);
      if (!col) return c;
      const fiches = dedans ? [...col.fiches, id] : col.fiches.filter((f) => f !== id);
      return poser(c, "collection", cle, { ...col, fiches: [...new Set(fiches)] }, m);
    });
  }

  function creer(e: FormEvent) {
    e.preventDefault();
    const propre = nom.trim().slice(0, 60);
    if (!propre) return;
    void modifier((c, m) => poser(c, "collection", nouvelId(), { nom: propre, fiches: [id] }, m));
    setNom("");
  }

  return (
    <>
      <div className={styles.actions} role="group" aria-label={tr("actions")}>
        <button
          type="button"
          className={styles.bouton}
          aria-pressed={gardee}
          onClick={() => void garder()}
          disabled={carnet === null}
        >
          <Icone>
            <path
              d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M10 3v7l2-1.5 2 1.5V3"
              fill={gardee ? "var(--safran)" : "none"}
            />
          </Icone>
          <span>{gardee ? t("gardeeBouton") : t("garder")}</span>
        </button>
        <button
          type="button"
          className={`${styles.bouton} ${styles.large}`}
          onClick={() => void auxCourses()}
          disabled={carnet === null}
        >
          {panier}
          <span>{t("auxCourses")}</span>
        </button>
        <button
          type="button"
          className={styles.icone}
          aria-label={tr("partager")}
          onClick={() => void partager()}
        >
          <Icone>
            <path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8" />
          </Icone>
        </button>
        <button
          type="button"
          className={styles.icone}
          popoverTarget={PLUS}
          aria-haspopup="dialog"
          aria-label={tr("plusActions")}
        >
          <Icone>
            <path d="M5 12h.01M12 12h.01M19 12h.01" strokeWidth="3" />
          </Icone>
        </button>
      </div>

      <div
        id={PLUS}
        popover="auto"
        role="dialog"
        aria-labelledby="titre-plus"
        className={styles.plus}
      >
        <div>
          <h2 id="titre-plus">{titre}</h2>
          <button
            type="button"
            className={styles.icone}
            popoverTarget={PLUS}
            popoverTargetAction="hide"
            aria-label={tr("fermer")}
          >
            <Icone>
              <path d="M6 6l12 12M18 6L6 18" />
            </Icone>
          </button>
        </div>
        <ul>
          <li className={styles.telephone}>
            <button type="button" onClick={() => void auxCourses()} disabled={carnet === null}>
              {panier}
              {tr("ajouterCourses")}
              <small>{tr("pourN", { n: personnes })}</small>
            </button>
          </li>
          <li>
            <button
              type="button"
              onClick={() => {
                fermerPlus();
                window.print();
              }}
            >
              <Icone>
                <path d="M7 8V3h10v5M7 17H4V8h16v9h-3M7 14h10v7H7z" />
              </Icone>
              {tr("imprimer")}
            </button>
          </li>
          {children}
        </ul>
      </div>

      <div className={styles.toast} role="status">
        {message && (
          <p>
            <span>{message.texte}</span>
            {message.voir && (
              <Link href={{ pathname: "/carnet", query: { onglet: "courses" } }} prefetch={false}>
                {t("voir")}
              </Link>
            )}
            {message.annuler && (
              <button
                type="button"
                onClick={() => {
                  message.annuler?.();
                  setMessage(null);
                }}
              >
                {t("annuler")}
              </button>
            )}
          </p>
        )}
      </div>

      <dialog ref={feuille} className={styles.feuille} aria-labelledby="titre-ranger">
        <h2 id="titre-ranger">{t("rangerTitre", { titre })}</h2>
        <p>{t("rangerTexte")}</p>
        {collections.length > 0 && (
          <ul>
            {collections.map(([cle, col]) => (
              <li key={cle}>
                <label>
                  <input
                    type="checkbox"
                    checked={col.fiches.includes(id)}
                    onChange={(e) => ranger(cle, e.target.checked)}
                  />
                  <span>{col.nom}</span>
                  <span className={styles.feuilleNombre}>{col.fiches.length}</span>
                </label>
              </li>
            ))}
          </ul>
        )}
        <form onSubmit={creer} className={styles.feuilleNouvelle}>
          <label htmlFor="nouvelle-collection">{t("nouvelleCollection")}</label>
          <div>
            <input
              id="nouvelle-collection"
              value={nom}
              maxLength={60}
              placeholder={t("nouvelleExemple")}
              onChange={(e) => setNom(e.target.value)}
            />
            <button type="submit">{t("creer")}</button>
          </div>
        </form>
        <button
          type="button"
          className={styles.feuilleTermine}
          onClick={() => feuille.current?.close()}
        >
          {t("termine")}
        </button>
        <button type="button" className={styles.feuilleRetirer} onClick={() => void retirer()}>
          {t("retirer")}
        </button>
      </dialog>
    </>
  );
}
