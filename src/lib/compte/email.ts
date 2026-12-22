import { z } from "zod";

/**
 * Connexion par e-mail (CA8.1, planche J6 A) : un code à 6 chiffres et un lien, envoyés par
 * Supabase (par Resend en production). Formats acceptés par nos routes.
 */
export const schemaDemandeCode = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  langue: z.enum(["fr", "en"]),
  suite: z.string().max(300).optional(),
  jeton: z.string().max(2048),
});

export const schemaVerifierCode = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  // On accepte « 482 913 » ou « 482913 » (collé depuis l'e-mail).
  code: z
    .string()
    .max(20)
    .transform((c) => c.replace(/\s+/g, ""))
    .pipe(z.string().regex(/^\d{6}$/)),
  langue: z.enum(["fr", "en"]),
  suite: z.string().max(300).optional(),
});

/** Lit un petit corps JSON (2 Ko au plus) avec un schéma ; null si refusé. */
export async function lireJson<T>(requete: Request, schema: z.ZodType<T>): Promise<T | null> {
  const taille = Number(requete.headers.get("content-length") ?? "0");
  if (taille > 2048) return null;
  const texte = await requete.text();
  if (texte.length > 2048) return null;
  try {
    const lu = schema.safeParse(JSON.parse(texte));
    return lu.success ? lu.data : null;
  } catch {
    return null;
  }
}
