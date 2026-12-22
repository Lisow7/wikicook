/** Accepter les règles de la communauté et la licence (planche J5 C1), une fois par compte. */
import { captureException } from "@sentry/nextjs";
import {
  clientSupabase,
  CompteIndisponible,
  origineRefusee,
  reponse,
  utilisateur,
} from "@/lib/compte/serveur";

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  try {
    const client = await clientSupabase();
    if (!(await utilisateur(client))) return reponse({ erreur: "connexion" }, 401);
    const { error } = await client.rpc("accepter_regles");
    if (error?.code === "42501") return reponse({ erreur: "compte" }, 403);
    if (error) throw new Error(`règles : ${error.code ?? ""} ${error.message}`);
    return reponse({ ok: true });
  } catch (e) {
    if (!(e instanceof CompteIndisponible)) captureException(e);
    return reponse({ erreur: "indisponible" }, 503);
  }
}
