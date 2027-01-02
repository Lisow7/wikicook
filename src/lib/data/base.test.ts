import { afterEach, beforeEach, expect, it, vi } from "vitest";

const captures: unknown[] = [];
vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({ captureException: (e: unknown) => captures.push(e) }));

type Options = RequestInit & { next: { revalidate?: number } };
let reponses: (() => Response)[] = [];
let durees: (number | undefined)[] = [];

beforeEach(() => {
  vi.resetModules();
  captures.length = 0;
  durees = [];
  vi.stubEnv("SUPABASE_URL", "https://base.test");
  vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "cle");
  vi.stubGlobal("fetch", (_url: string, o: Options) => {
    durees.push(o.next.revalidate);
    return Promise.resolve().then(reponses.shift()!);
  });
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const lire = async (duree?: number) =>
  (await import("./base")).lireBase("fiches_en_alerte", "fiches", duree);

it("lit la base du premier coup, avec la durée demandée", async () => {
  reponses = [() => Response.json([1])];
  expect(await lire(86400)).toEqual([1]);
  expect(durees).toEqual([86400]);
});

it("un accroc : le second essai suffit, sans alerte", async () => {
  reponses = [() => new Response("", { status: 503 }), () => Response.json([1])];
  expect(await lire(86400)).toEqual([1]);
  expect(durees).toEqual([86400, 60]);
  expect(captures).toEqual([]);
});

it("en panne, la page ne vit que 60 secondes, et une seule alerte part", async () => {
  const coupee = () => {
    throw new TypeError("fetch failed");
  };
  reponses = [coupee, coupee, coupee, coupee];
  expect(await lire(86400)).toBeNull();
  expect(await lire()).toBeNull();
  expect(durees).toEqual([86400, 60, undefined, 60]);
  expect(captures).toHaveLength(1);
});

it("une fonction absente n'est pas une panne", async () => {
  reponses = [() => new Response("", { status: 404 })];
  expect(await lire(86400)).toBeNull();
  expect(durees).toEqual([86400]);
  expect(captures).toEqual([]);
});
