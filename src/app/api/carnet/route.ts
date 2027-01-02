/**
 * Synchronisation du carnet (CA7.4) : POST { elements } → { elements } après fusion.
 * Réservée aux comptes qui ont coché « J'ai 15 ans ou plus » (profil créé, CA8.4).
 */
import { captureException } from "@sentry/nextjs";
import { carnetValide } from "@/lib/appareil/carnet";
import {
  clientSupabase,
  CompteIndisponible,
  erreurBase,
  noterVisite,
  origineRefusee,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";

const TAILLE_MAX = 1_000_000;

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  const longueur = Number(requete.headers.get("content-length") ?? "0");
  if (longueur > TAILLE_MAX) return reponse({ erreur: "trop-grand" }, 413);

  let corps: unknown;
  try {
    const texte = await requete.text();
    if (texte.length > TAILLE_MAX) return reponse({ erreur: "trop-grand" }, 413);
    corps = JSON.parse(texte);
  } catch {
    return reponse({ erreur: "format" }, 400);
  }
  // Même vérification qu'à la lecture de l'appareil : seuls les éléments bien formés passent.
  const elements = carnetValide((corps as { elements?: unknown } | null)?.elements);

  try {
    const client = await clientSupabase();
    const moi = await utilisateur(client);
    if (!moi) return reponse({ erreur: "connexion" }, 401);
    const { data: profil, error: illisible } = await client
      .from("profiles")
      .select("*")
      .eq("id", moi.id)
      .maybeSingle();
    if (illisible) throw erreurBase("carnet, profil", illisible);
    if (!profil) return reponse({ erreur: "profil" }, 403);
    await noterVisite(client, profil.vu_le);

    let { data, error } = await client.rpc("fusionner_carnet", { p_elements: elements });
    // Une base pas encore à jour refuse les semaines : le reste du carnet passe quand même.
    if (error?.code === "23514") {
      const connus = Object.entries(elements).filter(([cle]) => !cle.startsWith("semaine:"));
      ({ data, error } = await client.rpc("fusionner_carnet", {
        p_elements: Object.fromEntries(connus),
      }));
    }
    if (error) throw new Error(`fusionner_carnet : ${error.code ?? ""} ${error.message}`);
    const fusionne = Object.fromEntries(
      ((data ?? []) as { cle: string; v: unknown; t: number }[]).map((e) => [
        e.cle,
        { v: e.v, t: Number(e.t) },
      ]),
    );
    return reponse({ elements: carnetValide(fusionne) });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
