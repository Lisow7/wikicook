/**
 * Contenu d'une version publiée (planche J5 E2, comparer) : GET ?id=<uuid>.
 * Une version ne change jamais, mais elle peut être masquée : la réponse ne se garde qu'une heure.
 */
import { captureException } from "@sentry/nextjs";
import { z } from "zod";
import { clientSupabase, CompteIndisponible, reponse } from "@/lib/compte/serveur";

export async function GET(requete: Request) {
  const id = z.uuid().safeParse(new URL(requete.url).searchParams.get("id"));
  if (!id.success) return reponse({ erreur: "format" }, 400);
  try {
    const client = await clientSupabase();
    const { data, error } = await client.rpc("version_fiche", { p_version: id.data });
    if (error) throw new Error(`version : ${error.code ?? ""} ${error.message}`);
    if (!data) return reponse({ erreur: "introuvable" }, 404);
    return new Response(JSON.stringify({ contenu: data }), {
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
