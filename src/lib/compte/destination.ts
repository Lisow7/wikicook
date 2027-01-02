import "server-only";
import { getPathname } from "@/i18n/navigation";
import { erreurBase, utilisateur, type clientSupabase } from "@/lib/compte/serveur";
import { rattacher } from "@/lib/contribuer/rattacher";

type Client = Awaited<ReturnType<typeof clientSupabase>>;

/**
 * Où aller une fois la session ouverte (Google, Discord ou e-mail) : première fois → « Créer
 * votre compte » (case 15 ans) ; sinon → la page demandée (suite) ou le carnet, qui se synchronise.
 * Renvoie null si personne n'est connecté.
 */
export async function destinationApresConnexion(
  client: Client,
  langue: "fr" | "en",
  suite: string | null,
): Promise<string | null> {
  const moi = await utilisateur(client);
  if (!moi) return null;
  const { data: profil, error } = await client
    .from("profiles")
    .select("id")
    .eq("id", moi.id)
    .maybeSingle();
  if (error) throw erreurBase("profil", error);
  if (!profil) {
    const bienvenue = getPathname({ locale: langue, href: "/compte/bienvenue" });
    return suite ? `${bienvenue}?suite=${encodeURIComponent(suite)}` : bienvenue;
  }
  await rattacher(client);
  if (suite) return suite;
  return getPathname({
    locale: langue,
    href: { pathname: "/carnet", query: { synchro: "premiere" } },
  });
}
