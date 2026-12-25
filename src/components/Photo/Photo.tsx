import { useTranslations } from "next-intl";
import { adresseDePhoto, TAILLES_PHOTO, type Photo as PhotoLibre } from "@/lib/contenu/photos";
import styles from "./Photo.module.css";

/**
 * La vraie photo du plat, en haut de sa page (planche « Toutes les recettes », version A) : pleine
 * largeur sur téléphone, avec son auteur et sa licence. Le crédit s'ouvre dans un `popover` du
 * navigateur : aucun JavaScript.
 */
export function Photo({ photo, langue }: { photo: PhotoLibre; langue: "fr" | "en" }) {
  const t = useTranslations("Photo");
  const largeur = TAILLES_PHOTO.grande;
  return (
    <figure className={styles.photo}>
      {/* eslint-disable-next-line @next/next/no-img-element -- déjà aux bonnes tailles. */}
      <img
        src={adresseDePhoto(photo.slug, "grande")}
        srcSet={`${adresseDePhoto(photo.slug, "petite")} ${TAILLES_PHOTO.petite}w, ${adresseDePhoto(photo.slug, "grande")} ${largeur}w`}
        sizes="(min-width: 1024px) 440px, 100vw"
        alt={photo.alt[langue]}
        width={largeur}
        height={(largeur * 3) / 4}
        fetchPriority="high"
        decoding="async"
      />
      <figcaption>
        <button type="button" popoverTarget="credit-photo" className={styles.credit}>
          {t("credit", { auteur: photo.auteur, licence: photo.licence })}
        </button>
        <div
          id="credit-photo"
          popover="auto"
          role="dialog"
          aria-labelledby="credit-titre"
          className={styles.feuille}
        >
          <h2 id="credit-titre">{t("titre")}</h2>
          <button
            type="button"
            popoverTarget="credit-photo"
            popoverTargetAction="hide"
            aria-label={t("fermer")}
            className={styles.fermer}
          >
            ×
          </button>
          <p>
            <strong>{photo.auteur}</strong>
            <br />
            {t("oeuvre", { titre: photo.titre, licence: photo.licence })}
          </p>
          <p>{t("allergie")}</p>
          <ul>
            <li>
              <a href={photo.page} rel="noopener">
                {t("origine")}
              </a>
            </li>
            <li>
              <a href={photo.lien_licence} rel="noopener license">
                {t("licence")}
              </a>
            </li>
          </ul>
        </div>
      </figcaption>
    </figure>
  );
}
