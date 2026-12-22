import "server-only";
import { captureException } from "@sentry/nextjs";
import { cookies } from "next/headers";
import type { clientSupabase } from "@/lib/compte/serveur";

/**
 * Signalements faits sans compte, puis connexion sur le même appareil (planche J5, A4) :
 * avant de partir vers Google ou Discord, la session anonyme reçoit un jeton à usage unique,
 * gardé 30 minutes dans un cookie HttpOnly ; le compte créé le présente pour reprendre ses
 * signalements. Le compte anonyme est alors effacé.
 */
const COOKIE = "wk_rattacher";
type Client = Awaited<ReturnType<typeof clientSupabase>>;

/** Appelé avant la connexion : ne fait rien si la session n'est pas anonyme. */
export async function preparerRattachement(client: Client): Promise<void> {
  const { data } = await client.auth.getUser();
  if (!data.user?.is_anonymous) return;
  const { data: jeton, error } = await client.rpc("preparer_rattachement");
  if (error || typeof jeton !== "string") return;
  (await cookies()).set(COOKIE, jeton, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/compte",
    maxAge: 30 * 60,
  });
}

/** Appelé une fois le compte créé (profil) : reprend les signalements, efface le cookie. */
export async function rattacher(client: Client): Promise<void> {
  const magasin = await cookies();
  const jeton = magasin.get(COOKIE)?.value;
  if (!jeton) return;
  magasin.delete({ name: COOKIE, path: "/api/compte" });
  if (!/^[0-9a-f]{64}$/.test(jeton)) return;
  const { error } = await client.rpc("rattacher_anonyme", { p_jeton: jeton });
  if (error) captureException(new Error(`rattacher : ${error.code ?? ""} ${error.message}`));
}
