"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { useTranslations } from "next-intl";
import { UNITES } from "@/lib/contenu/schema";
import styles from "./editeur.module.css";

/** Un ingrédient tel que l'éditeur le manipule (champs de la fiche). */
export interface IngredientEdite {
  id: string;
  nom: string;
  pluriel?: string;
  detail?: string;
  lexique?: string;
  quantite: number;
  unite: (typeof UNITES)[number];
  regle?: string;
  facultatif?: boolean;
  elision?: boolean;
}

export interface EntreeLexique {
  slug: string;
  nom: string;
}

/**
 * Feuille « Ingrédient » (planche J5 C3) : quantité, unité, nom, lien au lexique. Fenêtre modale
 * native (`<dialog>`) : le focus y reste, Échap ferme, le focus revient au bouton d'origine.
 */
export function FeuilleIngredient({
  ouvert,
  ingredient,
  lexique,
  onGarder,
  onRetirer,
  onFermer,
}: {
  ouvert: boolean;
  ingredient: IngredientEdite | null;
  lexique: readonly EntreeLexique[];
  onGarder: (i: Omit<IngredientEdite, "id"> & { id?: string }) => void;
  onRetirer?: () => void;
  onFermer: () => void;
}) {
  const t = useTranslations("Modifier");
  const ref = useRef<HTMLDialogElement>(null);
  const base = useId();
  const [quantite, setQuantite] = useState("");
  const [unite, setUnite] = useState<(typeof UNITES)[number]>("g");
  const [nom, setNom] = useState("");
  const [pluriel, setPluriel] = useState("");
  const [detail, setDetail] = useState("");
  const [relie, setRelie] = useState("");
  const [facultatif, setFacultatif] = useState(false);
  const [erreurs, setErreurs] = useState<{ quantite?: boolean; nom?: boolean }>({});

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (ouvert && !d.open) {
      // La feuille repart de l’ingrédient choisi à chaque ouverture.
      setQuantite(ingredient ? String(ingredient.quantite).replace(".", ",") : "");
      setUnite(ingredient?.unite ?? "g");
      setNom(ingredient?.nom ?? "");
      setPluriel(ingredient?.pluriel ?? "");
      setDetail(ingredient?.detail ?? "");
      const lien = ingredient?.lexique ?? ingredient?.id ?? "";
      setRelie(lexique.find((e) => e.slug === lien)?.nom ?? "");
      setFacultatif(Boolean(ingredient?.facultatif));
      setErreurs({});
      d.showModal();
    } else if (!ouvert && d.open) {
      d.close();
    }
  }, [ouvert, ingredient, lexique]);

  const entree = lexique.find((e) => e.nom.toLowerCase() === relie.trim().toLowerCase());

  function garder(e: FormEvent) {
    e.preventDefault();
    const q = Number(quantite.replace(",", ".").trim());
    const trouvees = { quantite: !(q > 0 && q < 100_000), nom: nom.trim().length === 0 };
    setErreurs(trouvees);
    if (trouvees.quantite || trouvees.nom) {
      ref.current
        ?.querySelector<HTMLElement>(
          trouvees.quantite ? `#${CSS.escape(`${base}-q`)}` : `#${CSS.escape(`${base}-n`)}`,
        )
        ?.focus();
      return;
    }
    onGarder({
      ...(ingredient?.id ? { id: ingredient.id } : {}),
      nom: nom.trim(),
      ...(unite === "piece" ? { pluriel: pluriel.trim() || nom.trim() } : {}),
      ...(detail.trim() ? { detail: detail.trim() } : {}),
      ...(entree ? { lexique: entree.slug } : {}),
      quantite: q,
      unite,
      regle: ingredient?.regle ?? "cuisine",
      facultatif,
      ...(ingredient?.elision !== undefined ? { elision: ingredient.elision } : {}),
    });
  }

  return (
    <dialog
      ref={ref}
      className={styles.feuille}
      aria-labelledby={`${base}-titre`}
      onClose={onFermer}
      onCancel={onFermer}
    >
      <form method="dialog" onSubmit={garder} noValidate>
        <h2 id={`${base}-titre`} className={styles.titreFeuille}>
          {t("ingredient")}
        </h2>
        <div className={styles.deux}>
          <div className={styles.champ}>
            <label htmlFor={`${base}-q`}>{t("quantite")}</label>
            <input
              id={`${base}-q`}
              inputMode="decimal"
              value={quantite}
              onChange={(e) => setQuantite(e.target.value)}
              aria-invalid={erreurs.quantite}
              aria-describedby={erreurs.quantite ? `${base}-qe` : undefined}
            />
            {erreurs.quantite ? (
              <p id={`${base}-qe`} className={styles.erreur}>
                {t("quantiteErreur")}
              </p>
            ) : null}
          </div>
          <div className={styles.champ}>
            <label htmlFor={`${base}-u`}>{t("unite")}</label>
            <select
              id={`${base}-u`}
              value={unite}
              onChange={(e) => setUnite(e.target.value as typeof unite)}
            >
              {UNITES.map((u) => (
                <option key={u} value={u}>
                  {t(`unites.${u}`)}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className={styles.champ}>
          <label htmlFor={`${base}-n`}>{t("nom")}</label>
          <input
            id={`${base}-n`}
            value={nom}
            maxLength={120}
            onChange={(e) => setNom(e.target.value)}
            aria-invalid={erreurs.nom}
            aria-describedby={erreurs.nom ? `${base}-ne` : undefined}
          />
          {erreurs.nom ? (
            <p id={`${base}-ne`} className={styles.erreur}>
              {t("nomErreur")}
            </p>
          ) : null}
        </div>
        {unite === "piece" ? (
          <div className={styles.champ}>
            <label htmlFor={`${base}-p`}>{t("pluriel")}</label>
            <input
              id={`${base}-p`}
              value={pluriel}
              maxLength={120}
              onChange={(e) => setPluriel(e.target.value)}
            />
          </div>
        ) : null}
        <div className={styles.champ}>
          <label htmlFor={`${base}-d`}>{t("detail")}</label>
          <input
            id={`${base}-d`}
            value={detail}
            maxLength={120}
            onChange={(e) => setDetail(e.target.value)}
          />
        </div>
        <div className={styles.champ}>
          <label htmlFor={`${base}-l`}>{t("relie")}</label>
          <input
            id={`${base}-l`}
            list={`${base}-liste`}
            value={relie}
            onChange={(e) => setRelie(e.target.value)}
            aria-describedby={`${base}-la`}
            autoComplete="off"
          />
          <datalist id={`${base}-liste`}>
            {lexique.map((e) => (
              <option key={e.slug} value={e.nom} />
            ))}
          </datalist>
          <small id={`${base}-la`}>
            {relie.trim() && !entree ? t("lexiqueInconnu", { mot: relie.trim() }) : t("relieAide")}
          </small>
        </div>
        <label className={styles.case}>
          <input
            type="checkbox"
            checked={facultatif}
            onChange={(e) => setFacultatif(e.target.checked)}
          />
          <span>{t("facultatifCase")}</span>
        </label>
        {onRetirer ? (
          <button type="button" className={styles.lienDanger} onClick={onRetirer}>
            {t("retirer")}
          </button>
        ) : null}
        <div className={styles.boutons}>
          <button type="button" className={styles.contour} onClick={onFermer}>
            {t("annuler")}
          </button>
          <button type="submit" className={styles.plein}>
            {t("garder")}
          </button>
        </div>
      </form>
    </dialog>
  );
}
