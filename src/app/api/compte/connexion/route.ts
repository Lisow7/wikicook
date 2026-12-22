/**
 * Départ de la connexion (CA8.1) : GET /api/compte/connexion?fournisseur=google&langue=fr
 * (&suite=/fr/… : page où revenir.) Redirige vers Google ou Discord ; le retour se fait sur /api/compte/retour (adresse à déclarer
 * dans la liste blanche de Supabase, § 8.1).
 */
import { getPathname } from "@/i18n/navigation";
import { configGoogle } from "@/lib/compte/google";
import { clientSupabase, FOURNISSEURS, langueDe, type Fournisseur } from "@/lib/compte/serveur";
import { suiteValide } from "@/lib/compte/suite";
import { preparerRattachement } from "@/lib/contribuer/rattacher";

export async function GET(requete: Request) {
  const url = new URL(requete.url);
  const langue = langueDe(url.searchParams.get("langue"));
  const fournisseur = url.searchParams.get("fournisseur");
  // Page où revenir ensuite (ex. : l'éditeur d'une fiche), sinon le carnet.
  const suite = suiteValide(url.searchParams.get("suite"));
  const retour = new URL("/api/compte/retour", url.origin);
  retour.searchParams.set("langue", langue);
  if (suite) retour.searchParams.set("suite", suite);
  const echec = new URL(
    `${getPathname({ locale: langue, href: "/connexion" })}#erreur`,
    url.origin,
  );
  if (!FOURNISSEURS.includes(fournisseur as Fournisseur)) return Response.redirect(echec, 303);
  // Google par notre propre route quand l'adresse de retour est déclarée chez Google (site public).
  if (fournisseur === "google" && configGoogle(url.origin)) {
    const google = new URL("/api/compte/google", url.origin);
    google.searchParams.set("langue", langue);
    if (suite) google.searchParams.set("suite", suite);
    return Response.redirect(google, 303);
  }
  try {
    const client = await clientSupabase();
    // Signalé sans compte sur cet appareil ? Le compte reprendra ces signalements.
    await preparerRattachement(client);
    const { data, error } = await client.auth.signInWithOAuth({
      provider: fournisseur as Fournisseur,
      options: {
        redirectTo: retour.toString(),
        skipBrowserRedirect: true,
        // Discord : seulement le nom et l'adresse ; Google : la portée de base.
        scopes: fournisseur === "discord" ? "identify email" : undefined,
      },
    });
    if (error || !data.url) return Response.redirect(echec, 303);
    return Response.redirect(data.url, 303);
  } catch {
    return Response.redirect(echec, 303);
  }
}
