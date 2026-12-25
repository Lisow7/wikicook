/**
 * Se déconnecter : POST { partout?: true }. Ici seulement, ou de tous les appareils (téléphone perdu).
 * Le carnet de l'appareil n'est pas touché : la page l'efface elle-même si on le demande.
 */
import { captureException } from "@sentry/nextjs";
import { z } from "zod";
import { lireJson } from "@/lib/compte/email";
import { clientSupabase, CompteIndisponible, origineRefusee, reponse } from "@/lib/compte/serveur";

const schema = z.object({ partout: z.boolean().optional() });

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  const partout = (await lireJson(requete, schema))?.partout === true;
  try {
    const client = await clientSupabase();
    if (partout) {
      const { error } = await client.auth.signOut({ scope: "global" });
      // Un téléphone perdu reste peut-être connecté : on ne dit pas « c'est fait ».
      if (error) return reponse({ erreur: "indisponible" }, 503);
    }
    await client.auth.signOut({ scope: "local" });
  } catch (e) {
    if (partout) {
      if (!(e instanceof CompteIndisponible)) captureException(e);
      return reponse({ erreur: "indisponible" }, 503);
    }
    // Déjà déconnecté ou base injoignable : les cookies sont effacés quand même par le client.
  }
  return reponse({ ok: true });
}
