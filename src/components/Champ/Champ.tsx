import { useId, type ComponentProps, type ReactNode } from "react";
import styles from "./Champ.module.css";

type Commun = {
  libelle: string;
  /** Indice court sous le libellé (« Pourquoi ? · obligatoire »). */
  aide?: string;
  erreur?: string;
  /**
   * Valeur changée et pas encore enregistrée : bordure safran et ce texte sous le champ
   * (« Modifié », traduit par l'appelant), relié au champ pour les lecteurs d'écran.
   */
  modifie?: string;
};

type PropsLigne = Commun & Omit<ComponentProps<"input">, "id"> & { multiligne?: false };
type PropsZone = Commun & Omit<ComponentProps<"textarea">, "id"> & { multiligne: true };

const PROPRES = ["libelle", "aide", "erreur", "modifie", "multiligne", "className"] as const;

/** Les attributs à passer tels quels à l'élément natif (tout sauf les propriétés du composant). */
function attributsNatifs<T extends object>(props: T): Omit<T, (typeof PROPRES)[number]> {
  const copie = { ...props } as Record<string, unknown>;
  for (const cle of PROPRES) delete copie[cle];
  return copie as Omit<T, (typeof PROPRES)[number]>;
}

/**
 * Champ de saisie (planche WK-00-composants) : libellé visible, indice, erreur et état « modifié »
 * reliés au champ. `multiligne` donne une zone de texte.
 */
export function Champ(props: PropsLigne | PropsZone) {
  const id = useId();
  const { libelle, aide, erreur, modifie } = props;
  const idAide = aide ? `${id}-aide` : undefined;
  const idEtat = erreur || modifie ? `${id}-etat` : undefined;
  const commun = {
    id,
    className: [styles.saisie, modifie && styles.modifie].filter(Boolean).join(" "),
    "aria-invalid": erreur ? true : undefined,
    "aria-describedby": [idAide, idEtat].filter(Boolean).join(" ") || undefined,
  } as const;

  const saisie: ReactNode = props.multiligne ? (
    <textarea rows={4} {...attributsNatifs(props)} {...commun} />
  ) : (
    <input {...attributsNatifs(props)} {...commun} />
  );

  return (
    <div className={[styles.champ, props.className].filter(Boolean).join(" ")}>
      <label htmlFor={id} className={styles.libelle}>
        {libelle}
      </label>
      {aide && (
        <p id={idAide} className={styles.aide}>
          {aide}
        </p>
      )}
      {saisie}
      {erreur ? (
        <p id={idEtat} className={styles.erreur}>
          {erreur}
        </p>
      ) : (
        modifie && (
          <p id={idEtat} className={styles.etatModifie}>
            {modifie}
          </p>
        )
      )}
    </div>
  );
}
