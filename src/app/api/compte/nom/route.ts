/** Changer son nom affiché : POST { nom }. Les anciennes modifications prennent aussi ce nom. */
import { z } from "zod";
import { lireJson } from "@/lib/compte/email";
import { NOM_RESERVE, schemaNom } from "@/lib/compte/nom";
import {
  ABSENTE,
  avecCompte,
  erreurBase,
  LIMITE,
  refusDeGestion,
  reponse,
} from "@/lib/compte/serveur";
import type { MaMesure } from "@/lib/domain/gestion";

const schema = z.strictObject({ nom: schemaNom });

export function POST(requete: Request) {
  return avecCompte(requete, async (client, moi) => {
    const d = await lireJson(requete, schema);
    if (!d) return reponse({ erreur: "pseudo" }, 400);
    const { error: limite } = await client.rpc("limiter_compte", { p_action: "nom" });
    if (limite?.code === LIMITE) return reponse({ erreur: "trop" }, 429);
    if (limite && limite.code !== ABSENTE) throw erreurBase("limite", limite);
    const { data, error } = await client
      .from("profiles")
      .update({ pseudo: d.nom })
      .eq("id", moi.id)
      .select("pseudo")
      .maybeSingle();
    const refuse = error && refusDeGestion(error);
    if (refuse) return refuse;
    if (error?.code === NOM_RESERVE) return reponse({ erreur: "reserve" }, 409);
    if (error) throw erreurBase("nom", error);
    if (!data) return reponse({ erreur: "profil" }, 403);
    // Un nouveau nom répond à « Votre nom a été changé ».
    const { data: mesures } = await client.rpc("mes_mesures");
    await Promise.all(
      ((mesures ?? []) as MaMesure[])
        .filter((m) => m.genre === "rename" && !m.lue)
        .map((m) => client.rpc("lire_mesure", { p_id: m.id })),
    );
    return reponse({ nom: data.pseudo as string });
  });
}
