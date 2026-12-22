import "server-only";
import { revalidateTag } from "next/cache";
import { z } from "zod";
import type { clientSupabase } from "@/lib/compte/serveur";
import { incoherences, schemaFiche } from "@/lib/contenu/schema";
import { ETIQUETTE_FICHES } from "@/lib/data/recettes";

/** Outils serveur de l'éditeur de fiches (SPEC F9, planche J5 C). */
type Client = Awaited<ReturnType<typeof clientSupabase>>;

export const ADRESSE_FICHE = /^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/;

/** La fiche en base (identifiant, version courante et son contenu), ou null. */
export async function ficheEnBase(client: Client, adresse: string) {
  if (!ADRESSE_FICHE.test(adresse)) return null;
  const [region, slug] = adresse.split("/");
  const { data } = await client
    .from("recipes")
    .select("id, current_version_id")
    .eq("region_id", region)
    .eq("slug", slug)
    .maybeSingle();
  const rec = data as { id: string; current_version_id: string | null } | null;
  if (!rec?.current_version_id) return null;
  const { data: v } = await client
    .from("recipe_versions")
    .select("id, content, created_at")
    .eq("id", rec.current_version_id)
    .maybeSingle();
  const version = v as { id: string; content: Record<string, unknown>; created_at: string } | null;
  if (!version) return null;
  const { count } = await client
    .from("recipe_versions")
    .select("id", { count: "exact", head: true })
    .eq("recipe_id", rec.id);
  return {
    recette: rec.id,
    base: version.id,
    contenu: version.content,
    le: version.created_at,
    versions: count ?? 1,
  };
}

/**
 * Revalide une fiche envoyée par l'éditeur avec le schéma des fichiers (la base revérifie
 * la structure). Renvoie la liste des problèmes, vide si tout va bien.
 */
export function problemesDeFiche(contenu: unknown): string[] {
  if (typeof contenu !== "object" || contenu === null || Array.isArray(contenu)) return ["format"];
  const { histoire, ...entete } = contenu as Record<string, unknown>;
  const f = schemaFiche.safeParse({ ...entete, statut: "brouillon" });
  if (!f.success) return f.error.issues.map((i) => `${i.path.join(".")} : ${i.message}`);
  if (
    !z
      .array(z.string().max(5000))
      .max(50)
      .safeParse(histoire ?? []).success
  )
    return ["histoire"];
  return incoherences(f.data);
}

/** Une publication change une fiche publique : ses pages sont reconstruites à la demande. */
export function fichesPubliees(): void {
  revalidateTag(ETIQUETTE_FICHES, { expire: 0 });
}
