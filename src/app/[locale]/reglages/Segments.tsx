import styles from "./reglages.module.css";

/** Un choix parmi deux ou trois, en boutons accolés. */
export function Segments<T extends string>({
  legende,
  aide,
  nom,
  choix,
  valeur,
  libelle,
  lecteur,
  changer,
}: {
  legende: string;
  aide?: string;
  nom: string;
  choix: readonly T[];
  valeur: T | null;
  libelle: (c: T) => string;
  lecteur?: (c: T) => string;
  changer: (c: T) => void;
}) {
  return (
    <fieldset className={styles.groupe}>
      <legend>{legende}</legend>
      <div className={styles.segments}>
        {choix.map((c) => (
          <label key={c}>
            <input
              type="radio"
              name={nom}
              value={c}
              checked={valeur === c}
              disabled={valeur === null}
              onChange={() => changer(c)}
            />
            <span aria-hidden={lecteur ? true : undefined}>{libelle(c)}</span>
            {lecteur && <span className={styles.lecteur}>{lecteur(c)}</span>}
          </label>
        ))}
      </div>
      {aide && <p className={styles.aide}>{aide}</p>}
    </fieldset>
  );
}
