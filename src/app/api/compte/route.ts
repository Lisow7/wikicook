/** État du compte pour les pages (GET) : connecté ou non, profil créé ou non. Jamais mis en cache. */
import { captureException } from "@sentry/nextjs";
import {
  clientSupabase,
  CompteIndisponible,
  erreurBase,
  noterVisite,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";

export async function GET() {
  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    if (!moi) return reponse({ connecte: false });
    const { data: profil, error } = await client
      .from("profiles")
      // Toutes les colonnes : « vu_le » n'existe pas encore sur une base en retard d'une migration.
      .select("*")
      .eq("id", moi.id)
      .maybeSingle();
    // Illisible n'est pas absent : sinon un membre se voit proposer de créer son compte.
    if (error) throw erreurBase("profil", error);
    await noterVisite(client, profil?.vu_le);
    const meta = moi.user_metadata as Record<string, unknown>;
    const nom = [meta.full_name, meta.name, meta.user_name, meta.preferred_username].find(
      (v): v is string => typeof v === "string" && v.trim().length > 0,
    );
    return reponse({
      connecte: true,
      profil: profil !== null,
      pseudo: profil?.pseudo ?? null,
      // Un lien vers « À faire » dans le carnet ; le droit est revérifié là-bas.
      relecteur: profil?.role === "reviewer" || profil?.role === "admin",
      nomPropose: nom?.trim().slice(0, 40) ?? "",
      fournisseur: moi.app_metadata.provider ?? null,
      email: moi.email ?? null,
    });
  } catch (e) {
    // Base pas encore branchée (aperçu, poste local) : le site marche comme sans compte.
    if (e instanceof CompteIndisponible) return reponse({ connecte: false });
    captureException(e);
    return reponse({ connecte: false, indisponible: true });
  }
}
