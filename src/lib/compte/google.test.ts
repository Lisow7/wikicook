import { describe, expect, it, vi } from "vitest";
import {
  configGoogle,
  cookieAller,
  defiPkce,
  echangerCode,
  JETON,
  lireAller,
  memeEtat,
  nonceHache,
  nouvelAller,
  urlGoogle,
} from "./google";

const env = { GOOGLE_CLIENT_ID: "id.apps.googleusercontent.com", GOOGLE_CLIENT_SECRET: "secret" };

describe("connexion Google par notre route", () => {
  it("ne sert que les origines déclarées chez Google", () => {
    expect(configGoogle("https://wikicook.fr", env)).toEqual({
      clientId: env.GOOGLE_CLIENT_ID,
      secret: "secret",
    });
    expect(configGoogle("https://wikicook-cnzi-git-dev.vercel.app", env)).toBeNull();
    expect(
      configGoogle("http://localhost:3100", {
        ...env,
        GOOGLE_ORIGINES: "https://wikicook.fr, http://localhost:3100/",
      }),
    ).not.toBeNull();
    expect(configGoogle("https://wikicook.fr", { GOOGLE_CLIENT_ID: "id" })).toBeNull();
  });

  it("calcule le défi PKCE et le nonce haché comme les normes", async () => {
    // RFC 7636, annexe B.
    expect(await defiPkce("dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk")).toBe(
      "E9Melhoa2OwvFrEMTJguCHaoeK1t8URWbuGJSstw-cM",
    );
    expect(await nonceHache("abc")).toBe(
      "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
    );
  });

  it("envoie vers Google avec état, nonce haché et PKCE", async () => {
    const aller = nouvelAller("fr", "/fr/carnet");
    const url = await urlGoogle({ clientId: "id", secret: "s" }, "https://wikicook.fr", aller);
    expect(url.origin + url.pathname).toBe("https://accounts.google.com/o/oauth2/v2/auth");
    const p = url.searchParams;
    expect(p.get("redirect_uri")).toBe("https://wikicook.fr/api/compte/google/retour");
    expect(p.get("state")).toBe(aller.etat);
    expect(p.get("nonce")).toBe(await nonceHache(aller.nonce));
    expect(p.get("code_challenge")).toBe(await defiPkce(aller.verificateur));
    expect(p.get("code_challenge_method")).toBe("S256");
    expect(p.get("scope")).toBe("openid email profile");
    // Le secret ne part jamais dans l'adresse.
    expect(url.toString()).not.toContain("secret");
  });

  it("relit l'aller du cookie et refuse un cookie trafiqué", () => {
    const aller = nouvelAller("en", null);
    const { value, options } = cookieAller(aller, true);
    expect(options).toMatchObject({ httpOnly: true, secure: true, sameSite: "lax", maxAge: 600 });
    expect(lireAller(value)).toEqual(aller);
    expect(lireAller(undefined)).toBeNull();
    expect(lireAller("pas-du-json")).toBeNull();
    expect(lireAller(btoa(JSON.stringify({ ...aller, langue: "de" })))).toBeNull();
  });

  it("compare l'état sans accepter le vide", () => {
    expect(memeEtat("abc", "abc")).toBe(true);
    expect(memeEtat("abc", "abd")).toBe(false);
    expect(memeEtat("", "")).toBe(false);
    expect(memeEtat("abc", "abcd")).toBe(false);
  });

  it("échange le code contre le jeton d'identité, ou rien", async () => {
    const appeler = vi.fn(async () => Response.json({ id_token: "jeton", access_token: "a" }));
    const jeton = await echangerCode(
      { clientId: "id", secret: "s" },
      "https://wikicook.fr",
      "code",
      "verif",
      appeler as unknown as typeof fetch,
    );
    expect(jeton).toBe("jeton");
    const [adresse, init] = appeler.mock.calls[0] as unknown as [string, RequestInit];
    expect(adresse).toBe(JETON);
    const corps = new URLSearchParams(String(init.body));
    expect(corps.get("code_verifier")).toBe("verif");
    expect(corps.get("client_secret")).toBe("s");
    const refus = vi.fn(async () => new Response("non", { status: 400 }));
    expect(
      await echangerCode(
        { clientId: "id", secret: "s" },
        "https://wikicook.fr",
        "c",
        "v",
        refus as unknown as typeof fetch,
      ),
    ).toBeNull();
  });
});
