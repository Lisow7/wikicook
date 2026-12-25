import { z } from "zod";

/** Au moins une lettre, un chiffre ou un dessin : un nom fait d'espaces invisibles ne se voit pas. */
const VISIBLE = /[\p{L}\p{N}\p{Extended_Pictographic}]/u;
// Caractères de contrôle et marques invisibles (sens de lecture, espace nulle), sauf U+200D qui
// assemble certains émojis.
const INVISIBLE = /(?!\u200d)[\p{Cc}\p{Cf}]/u;

/** Le nom affiché sur le wiki, à la création du compte comme ensuite. La base refuse les noms réservés. */
export const schemaNom = z
  .string()
  .transform((n) => n.normalize("NFC").replace(/\s+/g, " ").trim())
  .pipe(
    z
      .string()
      .min(1)
      .max(40)
      .refine((n) => VISIBLE.test(n) && !INVISIBLE.test(n)),
  );

/** Code SQL de la base quand le nom imite l'équipe du site (`refuser_nom_reserve`). */
export const NOM_RESERVE = "23514";
