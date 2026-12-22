/**
 * Demander un code de connexion par e-mail (planche J6, A1) : POST { email, langue, suite, jeton }.
 *
 * Le jeton anti-robot Turnstile est vérifié par Supabase (captcha du projet) : sans lui, n'importe
 * qui pourrait faire envoyer des e-mails à n'importe quelle adresse. La réponse est la même qu'un
 * compte existe ou non (on ne révèle pas qui est inscrit). Supabase limite à un envoi par minute
 * et par adresse.
 */
import { lireJson, schemaDemandeCode } from "@/lib/compte/email";
import { clientSupabase, CompteIndisponible, origineRefusee, reponse } from "@/lib/compte/serveur";
import { suiteValide } from "@/lib/compte/suite";
import { preparerRattachement } from "@/lib/contribuer/rattacher";

export async function POST(requete: Request) {
  if (origineRefusee(requete)) return reponse({ erreur: "origine" }, 403);
  const d = await lireJson(requete, schemaDemandeCode);
  if (!d) return reponse({ erreur: "format" }, 400);
  const retour = new URL("/api/compte/retour/email", new URL(requete.url).origin);
  retour.searchParams.set("langue", d.langue);
  const suite = suiteValide(d.suite ?? null);
  if (suite) retour.searchParams.set("suite", suite);
  try {
    const client = await clientSupabase();
    // Signalé sans compte sur cet appareil ? Le compte reprendra ces signalements.
    await preparerRattachement(client);
    const { error } = await client.auth.signInWithOtp({
      email: d.email,
      options: {
        shouldCreateUser: true,
        emailRedirectTo: retour.toString(),
        captchaToken: d.jeton,
      },
    });
    if (!error) return reponse({ envoye: true });
    if (error.status === 429) return reponse({ erreur: "trop" }, 429);
    if (error.code === "captcha_failed") return reponse({ erreur: "robot" }, 403);
    if (error.code === "email_address_invalid") return reponse({ erreur: "format" }, 400);
    return reponse({ erreur: "indisponible" }, 503);
  } catch (e) {
    return reponse({ erreur: "indisponible" }, e instanceof CompteIndisponible ? 503 : 500);
  }
}
