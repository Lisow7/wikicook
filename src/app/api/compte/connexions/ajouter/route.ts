/**
 * Ajouter une façon de se connecter : POST { fournisseur, langue } → { aller }, l'adresse de Google
 * ou de Discord où la page envoie la personne. Un POST et non un lien : un autre site ne peut pas
 * lancer cet ajout à la place de la personne.
 */
import { cookies } from "next/headers";
import { z } from "zod";
import { lireJson } from "@/lib/compte/email";
import { configGoogle, cookieAller, nouvelAller, urlGoogle } from "@/lib/compte/google";
import { avecCompte, erreurBase, FOURNISSEURS, reponse } from "@/lib/compte/serveur";

const schema = z.strictObject({
  fournisseur: z.enum(FOURNISSEURS),
  langue: z.enum(["fr", "en"]),
});

export function POST(requete: Request) {
  return avecCompte(requete, async (client) => {
    const d = await lireJson(requete, schema);
    if (!d) return reponse({ erreur: "format" }, 400);
    const url = new URL(requete.url);
    const google = d.fournisseur === "google" ? configGoogle(url.origin) : null;
    if (google) {
      const aller = nouvelAller(d.langue, null, true);
      const { name, value, options } = cookieAller(aller, url.protocol === "https:");
      (await cookies()).set(name, value, options);
      return reponse({ aller: (await urlGoogle(google, url.origin, aller)).toString() });
    }
    const retour = new URL("/api/compte/retour", url.origin);
    retour.searchParams.set("langue", d.langue);
    retour.searchParams.set("ajout", "1");
    const { data, error } = await client.auth.linkIdentity({
      provider: d.fournisseur,
      options: {
        redirectTo: retour.toString(),
        skipBrowserRedirect: true,
        scopes: d.fournisseur === "discord" ? "identify email" : undefined,
      },
    });
    if (error) throw erreurBase("ajouter une connexion", error);
    if (!data.url) return reponse({ erreur: "indisponible" }, 503);
    return reponse({ aller: data.url });
  });
}
