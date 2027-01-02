import "server-only";
import { personne, type clientSupabase } from "./serveur";

type Client = Awaited<ReturnType<typeof clientSupabase>>;

/**
 * Noter, demander une recette, voter : la session de la personne, ou une session anonyme ouverte
 * ici si elle n'a pas de compte (le jeton Turnstile est vérifié par Supabase). Rend la raison d'un
 * refus, sinon null.
 */
export async function ouvrirSession(
  client: Client,
  jeton: string,
): Promise<null | "robot" | "trop"> {
  if (await personne(client)) return null;
  if (!jeton) return "robot";
  const { error } = await client.auth.signInAnonymously({ options: { captchaToken: jeton } });
  if (!error) return null;
  if (!error.status || error.status >= 500) throw new Error(`session anonyme : ${error.status}`);
  return error.status === 429 ? "trop" : "robot";
}
