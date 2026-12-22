/**
 * Ne plus recevoir un e-mail du site, sans se connecter (planche J6 A7) :
 *  - POST « List-Unsubscribe=One-Click » envoyé par la messagerie (RFC 8058) → 200 ;
 *  - POST du formulaire de la page /desabonnement → retour sur la page, « c'est fait ».
 * Le jeton (dans l'adresse) ne sert qu'à ça : pas de contrôle d'origine, l'action est sans risque.
 * Un GET ne désinscrit pas : les antivirus de messagerie ouvrent les liens tout seuls.
 */
import { captureException } from "@sentry/nextjs";
import { z } from "zod";
import { clientSupabase, CompteIndisponible, PAS_DE_CACHE } from "@/lib/compte/serveur";

const parametres = z.object({
  j: z.uuid(),
  t: z.enum(["signalement", "modifications", "tout"]),
  l: z.enum(["fr", "en"]).default("fr"),
});

const PAGE = { fr: "/fr/desabonnement", en: "/en/unsubscribe" } as const;

export async function POST(requete: Request) {
  const url = new URL(requete.url);
  const corps = await requete.text().catch(() => "");
  const unClic = corps.includes("List-Unsubscribe=One-Click");
  const lu = parametres.safeParse(Object.fromEntries(url.searchParams));
  let fait = false;
  if (lu.success) {
    try {
      const client = await clientSupabase();
      const { data, error } = await client.rpc("se_desabonner", {
        p_jeton: lu.data.j,
        p_quoi: lu.data.t,
      });
      if (error) throw new Error(`désabonner : ${error.code ?? ""} ${error.message}`);
      fait = data === true;
    } catch (e) {
      if (!(e instanceof CompteIndisponible)) captureException(e);
      if (unClic) return new Response(null, { status: 503, headers: PAS_DE_CACHE });
      const page = PAGE[lu.data.l];
      return Response.redirect(new URL(`${page}?erreur=1`, url), 303);
    }
  }
  if (unClic) return new Response(null, { status: lu.success ? 200 : 400, headers: PAS_DE_CACHE });
  const page = PAGE[lu.success ? lu.data.l : "fr"];
  return Response.redirect(new URL(`${page}?${fait ? "fait=1" : "invalide=1"}`, url), 303);
}
