/** Se déconnecter (POST) : la session de cet appareil seulement ; le carnet reste sur l'appareil. */
import { clientSupabase, origineRefusee, reponse } from "@/lib/compte/serveur";

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  try {
    const client = await clientSupabase();
    await client.auth.signOut({ scope: "local" });
  } catch {
    // Déjà déconnecté ou base injoignable : les cookies sont effacés quand même par le client.
  }
  return reponse({ ok: true });
}
