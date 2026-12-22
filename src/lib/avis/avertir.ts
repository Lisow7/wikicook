import "server-only";
import type { clientSupabase } from "@/lib/compte/serveur";
import {
  courrielProposition,
  courrielSignalement,
  type Courriel,
  type Decision,
  type Langue,
} from "./modeles";

type Client = Awaited<ReturnType<typeof clientSupabase>>;

export type Avis = { a: string; courriel: Courriel; idempotence: string };

const langue = (v: unknown): Langue => (v === "en" ? "en" : "fr");
// Base pas encore à jour (aperçu avant publication) : pas d'e-mail, pas d'alerte.
const ABSENTE = "PGRST202";

const texte = (v: unknown): string | null => (typeof v === "string" && v.length > 0 ? v : null);

/**
 * Prépare l'e-mail « signalement corrigé », lu par le relecteur qui vient de décider. Null si la
 * personne ne l'a pas activé (ou n'a pas d'adresse) : la base ne renvoie alors rien.
 */
export async function avisSignalement(client: Client, id: string): Promise<Avis | null> {
  const { data, error } = await client.rpc("avis_signalement", { p_id: id });
  if (error?.code === ABSENTE) return null;
  if (error) throw new Error(`avis signalement : ${error.code ?? ""} ${error.message}`);
  const l = (Array.isArray(data) ? data[0] : null) as Record<string, unknown> | null;
  const a = texte(l?.email);
  const jeton = texte(l?.jeton);
  if (!l || !a || !jeton) return null;
  return {
    a,
    idempotence: `signalement-${id}`,
    courriel: courrielSignalement({
      langue: langue(l.langue),
      jeton,
      code: texte(l.code) ?? "",
      region: texte(l.region),
      slug: texte(l.slug),
      titre: texte(l.titre),
      reponse: texte(l.reponse),
    }),
  };
}

/** Prépare l'e-mail « réponse à mes modifications » (publiée, question ou refus). */
export async function avisProposition(client: Client, id: string): Promise<Avis | null> {
  const { data, error } = await client.rpc("avis_proposition", { p_id: id });
  if (error?.code === ABSENTE) return null;
  if (error) throw new Error(`avis proposition : ${error.code ?? ""} ${error.message}`);
  const l = (Array.isArray(data) ? data[0] : null) as Record<string, unknown> | null;
  const a = texte(l?.email);
  const jeton = texte(l?.jeton);
  const decision = l?.decision;
  if (!l || !a || !jeton) return null;
  if (decision !== "validated" && decision !== "asked" && decision !== "refused") return null;
  return {
    a,
    idempotence: `proposition-${id}-${decision as Decision}-${texte(l.decide_le) ?? ""}`,
    courriel: courrielProposition({
      langue: langue(l.langue),
      jeton,
      decision,
      region: texte(l.region),
      slug: texte(l.slug),
      titre: texte(l.titre) ?? "",
      motif: texte(l.motif),
    }),
  };
}
