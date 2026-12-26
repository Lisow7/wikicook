/**
 * Historique d'une fiche (planche J5 E1) : GET ?fiche=<région>/<slug>. Ouvert à tous, sans
 * compte. Dit aussi si la personne est relectrice (bouton « Restaurer », revérifié en base).
 */
import { captureException } from "@sentry/nextjs";
import { clientSupabase, CompteIndisponible, reponse, utilisateur } from "@/lib/compte/serveur";
import { ADRESSE_FICHE } from "@/lib/contribuer/fiches";

export async function GET(requete: Request) {
  const adresse = new URL(requete.url).searchParams.get("fiche") ?? "";
  if (!ADRESSE_FICHE.test(adresse)) return reponse({ erreur: "format" }, 400);
  const [region, slug] = adresse.split("/");
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    let relecteur = false;
    let admin = false;
    if (moi) {
      const { data } = await client.from("profiles").select("role").eq("id", moi.id).maybeSingle();
      const role = (data as { role?: string } | null)?.role;
      admin = role === "admin";
      relecteur = admin || role === "reviewer";
    }
    const { data, error } = await client.rpc("historique_fiche", {
      p_region: region,
      p_slug: slug,
    });
    if (error) throw new Error(`historique : ${error.code ?? ""} ${error.message}`);
    const lignes = (data ?? []) as unknown[];
    if (lignes.length === 0) return reponse({ erreur: "introuvable" }, 404);
    return reponse({ relecteur, admin, lignes });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
