"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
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
import { personnesAffichees } from "@/lib/appareil/personnesAffichees";
import styles from "./page.module.css";

type Props = {
  region: string;
  slug: string;
  titre: string;
  langue: "fr" | "en";
  portions: number;
  ingredients: IngredientCourses[];
};

type Message = { texte: string; annuler?: () => void; voir?: boolean };

/** Identifiant court et aléatoire d'une nouvelle collection. */
const nouvelId = () => Math.random().toString(36).slice(2, 10);

/**
 * « Garder » et « Aux courses » (planche J4, A1 et B2), sans compte : tout reste sur l'appareil.
 * Toucher « Gardée » une 2e fois ouvre une feuille « Ranger / Retirer » : un favori ne s'enlève
 * jamais par erreur.
 */
export function GarderFiche({ region, slug, titre, langue, portions, ingredients }: Props) {
  const t = useTranslations("Carnet");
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
    const personnes = personnesAffichees() ?? portions;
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
      <div className={styles.garder}>
        <button
          type="button"
          className={gardee ? styles.garderPlein : styles.garderBouton}
          aria-pressed={gardee}
          onClick={() => void garder()}
          disabled={carnet === null}
        >
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" strokeWidth="1.8">
            <path
              d="M7 4h10v17l-5-3.5L7 21z"
              fill={gardee ? "currentColor" : "none"}
              stroke="currentColor"
              strokeLinejoin="round"
            />
          </svg>
          {gardee ? t("gardeeBouton") : t("garder")}
        </button>
        <button
          type="button"
          className={styles.garderBouton}
          onClick={() => void auxCourses()}
          disabled={carnet === null}
        >
          <svg
            aria-hidden="true"
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          >
            <path d="M4 7h16l-1.5 11h-13zM9 7V5h6v2" />
          </svg>
          {t("auxCourses")}
        </button>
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
