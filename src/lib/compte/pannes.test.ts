import http from "node:http";
import type { AddressInfo } from "node:net";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

// Supabase en panne, joué par un petit serveur : une panne n'est jamais « pas connecté » ni « pas de
// compte ». Les vraies routes sont appelées, avec la vraie bibliothèque Supabase.
const MEMBRE = "11111111-1111-4111-8111-111111111111";
const ANONYME = "99999999-9999-4999-8999-999999999999";
const COOKIE = "sb-127-auth-token";

const cookies = new Map<string, string>();
const captures: unknown[] = [];
vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({ captureException: (e: unknown) => captures.push(e) }));
vi.mock("next/headers", () => ({
  cookies: () =>
    Promise.resolve({
      getAll: () => [...cookies].map(([name, value]) => ({ name, value })),
      get: (n: string) => (cookies.has(n) ? { name: n, value: cookies.get(n) } : undefined),
      set: (n: string, v: string) => void (v ? cookies.set(n, v) : cookies.delete(n)),
      delete: (o: { name: string }) => void cookies.delete(o.name),
    }),
}));

const b64 = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
const jeton = (sub: string) =>
  `${b64({ alg: "HS256", typ: "JWT" })}.${b64({ sub, exp: Math.floor(Date.now() / 1000) + 3600 })}.c2ln`;

/** Réponse de chaque service : un code d'erreur, « muet » (ne répond pas), ou rien (tout va bien). */
let panne: { session?: number; profil?: number | "muet" } = {};
let sansProfil = false;
let appels: string[] = [];
const serveur = http.createServer((q, r) => {
  const { pathname } = new URL(q.url ?? "", "http://x");
  appels.push(pathname);
  const json = (corps: unknown, code = 200) => {
    r.writeHead(code, { "content-type": "application/json" });
    r.end(JSON.stringify(corps));
  };
  if (pathname === "/auth/v1/user")
    return panne.session
      ? json({ message: "panne" }, panne.session)
      : json({ id: MEMBRE, is_anonymous: false, app_metadata: {}, user_metadata: {} });
  if (pathname === "/auth/v1/signup")
    return json({
      access_token: jeton(ANONYME),
      token_type: "bearer",
      expires_in: 3600,
      refresh_token: "a",
      user: { id: ANONYME, is_anonymous: true },
    });
  if (pathname === "/rest/v1/profiles") {
    if (panne.profil === "muet") return;
    if (panne.profil) return json({ code: "57014", message: "trop long" }, panne.profil);
    return json(sansProfil ? [] : [{ id: MEMBRE, pseudo: "Léa", role: "member" }]);
  }
  if (pathname === "/rest/v1/recipes") return json([{ id: MEMBRE }]);
  return json(null);
});

beforeAll(async () => {
  await new Promise<void>((ok) => serveur.listen(0, "127.0.0.1", ok));
  vi.stubEnv("SUPABASE_URL", `http://127.0.0.1:${(serveur.address() as AddressInfo).port}`);
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "cle");
});
afterAll(() => {
  vi.unstubAllEnvs();
  serveur.closeAllConnections();
  serveur.close();
});

const SESSION = `base64-${b64({
  access_token: jeton(MEMBRE),
  refresh_token: "m",
  token_type: "bearer",
  expires_in: 3600,
  expires_at: Math.floor(Date.now() / 1000) + 3600,
  user: { id: MEMBRE },
})}`;
beforeEach(() => {
  panne = {};
  sansProfil = false;
  appels = [];
  captures.length = 0;
  cookies.clear();
  cookies.set(COOKIE, SESSION);
});

const post = (corps: unknown) =>
  new Request("https://w.test/x", {
    method: "POST",
    headers: { origin: "https://w.test" },
    body: JSON.stringify(corps),
  });
const compte = async () => (await import("@/app/api/compte/route")).GET();
const annuler = async () => (await import("@/app/api/compte/annuler/route")).POST(post({}));
const noter = async () =>
  (await import("@/app/api/noter/route")).POST(
    post({ fiche: "europe/crepes", etoiles: 5, jeton: "j" }),
  );

describe("la connexion est en panne", () => {
  it.each([500, 503, 429])("erreur %i : « indisponible », et l'alerte part", async (code) => {
    panne = { session: code };
    expect(await (await compte()).json()).toEqual({ connecte: false, indisponible: true });
    expect(captures).toHaveLength(1);
  });

  it("noter ne remplace pas la session d'un membre par une session anonyme", async () => {
    panne = { session: 503 };
    expect((await noter()).status).toBe(503);
    expect(appels).not.toContain("/auth/v1/signup");
    expect(cookies.get(COOKIE)).toBe(SESSION);
  });

  it("une session refusée, elle, est bien « pas connecté »", async () => {
    panne = { session: 403 };
    expect(await (await compte()).json()).toEqual({ connecte: false });
    expect(captures).toHaveLength(0);
  });

  it("sans session, noter ouvre toujours une session anonyme", async () => {
    cookies.clear();
    expect((await noter()).status).toBe(200);
    expect(appels).toContain("/auth/v1/signup");
  });
});

describe("le profil est illisible", () => {
  it("un membre ne se voit pas proposer de créer son compte", async () => {
    panne = { profil: 500 };
    expect(await (await compte()).json()).toEqual({ connecte: false, indisponible: true });
  });

  it("« Annuler, rester sans compte » ne supprime rien dans le doute", async () => {
    panne = { profil: 500 };
    expect((await annuler()).status).toBe(503);
    expect(appels).not.toContain("/rest/v1/rpc/supprimer_mon_compte");
  });

  it("« Annuler » refuse si le compte existe, et supprime seulement sans profil", async () => {
    expect((await annuler()).status).toBe(409);
    sansProfil = true;
    expect((await annuler()).status).toBe(200);
    expect(appels).toContain("/rest/v1/rpc/supprimer_mon_compte");
  });

  it("une base qui ne répond pas est abandonnée après 8 secondes", async () => {
    panne = { profil: "muet" };
    const vrai = AbortSignal.timeout.bind(AbortSignal);
    const delai = vi.spyOn(AbortSignal, "timeout").mockImplementation(() => vrai(50));
    expect(await (await compte()).json()).toEqual({ connecte: false, indisponible: true });
    expect(delai).toHaveBeenCalledWith(8_000);
    delai.mockRestore();
  });
});
