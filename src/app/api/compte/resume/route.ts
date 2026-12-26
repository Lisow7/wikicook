/**
 * Tout ce qu'affichent « Mon compte » et ses pages (GET) : le nom, l'adresse, les connexions et les
 * chiffres. À part de /api/compte, que toutes les pages lisent et qui reste léger.
 */
import type { User } from "@supabase/supabase-js";
import { ABSENTE, avecCompte, erreurBase, noterVisite, reponse } from "@/lib/compte/serveur";
import type { MaMesure } from "@/lib/domain/gestion";
import { adresseApresRetrait, retirable, type Identite } from "@/lib/domain/connexions";

function identites(moi: User): Identite[] {
  return (moi.identities ?? []).map((i) => {
    const recu = (i.identity_data ?? {}) as Record<string, unknown>;
    return {
      id: i.identity_id,
      fournisseur: i.provider,
      email: typeof recu.email === "string" ? recu.email.toLowerCase() : null,
      verifiee: recu.email_verified === true,
      ajouteeLe: i.created_at ?? "",
    };
  });
}

export function GET(requete: Request) {
  return avecCompte(requete, async (client, moi) => {
    const [profil, chiffres, mesures] = await Promise.all([
      client.from("profiles").select("*").eq("id", moi.id).maybeSingle(),
      client.rpc("resume_compte"),
      client.rpc("mes_mesures"),
    ]);
    if (profil.error) throw erreurBase("profil", profil.error);
    if (chiffres.error && chiffres.error.code !== ABSENTE) {
      throw erreurBase("résumé du compte", chiffres.error);
    }
    if (mesures.error && mesures.error.code !== ABSENTE) {
      throw erreurBase("décisions", mesures.error);
    }
    if (!profil.data) return reponse({ erreur: "profil" }, 403);
    const p = profil.data as Record<string, unknown>;
    await noterVisite(client, p.vu_le);
    const c = (chiffres.data ?? null) as Record<string, number | boolean> | null;
    const liste = identites(moi);
    const adresse = moi.email?.toLowerCase() ?? null;
    return reponse({
      nom: p.pseudo,
      renomme:
        ((mesures.data ?? []) as MaMesure[]).find(
          (m) => m.genre === "rename" && !m.lue && !m.levee_le,
        ) ?? null,
      creeLe: p.created_at,
      email: moi.email ?? null,
      emails: Number(p.avis_signalement === true) + Number(p.avis_modifications === true),
      // Base pas encore à jour : un administrateur est présumé seul, par prudence.
      seulAdmin: c ? c.seul_admin === true : p.role === "admin",
      chiffres: c && {
        favoris: c.favoris,
        collections: c.collections,
        cuisines: c.cuisines,
        publiees: c.publiees,
        attente: c.attente,
        signalements: c.signalements,
        notes: c.notes,
      },
      connexions: liste
        .filter((i) => i.fournisseur !== "email")
        .map((i) => ({
          id: i.id,
          fournisseur: i.fournisseur,
          email: i.email,
          retirable: retirable(liste, i.id),
          adresseApres: adresseApresRetrait(liste, adresse, i.id),
        })),
    });
  });
}
