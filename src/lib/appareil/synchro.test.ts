import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const memoire = new Map<string, unknown>();
vi.mock("./stockage", () => ({
  lire: (cle: string) => Promise.resolve(structuredClone(memoire.get(cle))),
  ecrire: (cle: string, v: unknown) => {
    memoire.set(cle, structuredClone(v));
    return Promise.resolve(true);
  },
  changer: (cle: string, transformer: (v: unknown) => unknown) => {
    const nouveau = transformer(structuredClone(memoire.get(cle)) ?? null);
    memoire.set(cle, structuredClone(nouveau));
    return Promise.resolve(nouveau);
  },
}));

const { lireCarnet } = await import("./carnet");
const { synchroniser } = await import("./synchro");

const dal = { titre: "Dal tadka", region: "asie-du-sud", slug: "dal-tadka" };
const enCours = {
  fiche: "asie-du-sud/dal-tadka",
  titre: "Dal tadka",
  adresse: "/fr/cuisiner/asie-du-sud/dal-tadka",
  ecran: 3,
  total: 8,
  personnes: 4,
  coches: [],
  minuteurs: [],
};

function serveur(reponse: () => Response) {
  const appel = vi.fn((_url: string, init: RequestInit) => {
    void init;
    return Promise.resolve(reponse());
  });
  vi.stubGlobal("fetch", appel);
  return appel;
}

const json = (corps: unknown, status = 200) =>
  new Response(JSON.stringify(corps), { status, headers: { "Content-Type": "application/json" } });

beforeEach(() => memoire.clear());
afterEach(() => vi.unstubAllGlobals());

describe("synchroniser", () => {
  it("sans compte : 401, rien n'est changé sur l'appareil", async () => {
    memoire.set("carnet", { "favori:asie-du-sud/dal-tadka": { v: { ...dal, ajouteLe: 1 }, t: 5 } });
    serveur(() => json({ erreur: "connexion" }, 401));
    expect(await synchroniser()).toBe("sans-compte");
    expect(Object.keys(await lireCarnet())).toEqual(["favori:asie-du-sud/dal-tadka"]);
  });

  it("compte sans profil : 403 ; base en panne : indisponible ; réseau coupé : hors-ligne", async () => {
    serveur(() => json({}, 403));
    expect(await synchroniser()).toBe("profil-a-creer");
    serveur(() => json({}, 503));
    expect(await synchroniser()).toBe("indisponible");
    vi.stubGlobal("fetch", () => Promise.reject(new TypeError("réseau")));
    expect(await synchroniser()).toBe("hors-ligne");
  });

  it("envoie le carnet, la table et la recette en cours, puis réunit la réponse", async () => {
    const maintenant = Date.now();
    memoire.set("carnet", { "favori:asie-du-sud/dal-tadka": { v: { ...dal, ajouteLe: 1 }, t: 5 } });
    memoire.set("table", { personnes: 3, majLe: 100 });
    memoire.set("cuisine", { ...enCours, majLe: maintenant });
    const appel = serveur(() =>
      json({
        elements: {
          "favori:asie-du-sud/dal-tadka": { v: { ...dal, ajouteLe: 1 }, t: 5 },
          "libre:pain": { v: { nom: "Pain" }, t: 7 },
          "table:moi": { v: { personnes: 6 }, t: 200 },
          "encours:moi": { v: { ...enCours, majLe: maintenant }, t: maintenant },
        },
      }),
    );
    expect(await synchroniser()).toBe("a-jour");

    const envoye = JSON.parse(String(appel.mock.calls[0]?.[1].body)) as {
      elements: Record<string, { v: unknown; t: number }>;
    };
    expect(envoye.elements["table:moi"]).toEqual({ v: { personnes: 3 }, t: 100 });
    expect(envoye.elements["encours:moi"]?.t).toBe(maintenant);

    const carnet = await lireCarnet();
    expect(carnet["libre:pain"]?.v).toEqual({ nom: "Pain" });
    // La table et la recette en cours restent à part, pas dans le carnet de l'appareil.
    expect(carnet["table:moi"]).toBeUndefined();
    expect(memoire.get("table")).toMatchObject({ personnes: 6, majLe: 200 });
  });

  it("une recette finie ailleurs, plus récente, est oubliée ici", async () => {
    const maintenant = Date.now();
    memoire.set("cuisine", { ...enCours, majLe: maintenant - 1000 });
    serveur(() => json({ elements: { "encours:moi": { v: null, t: maintenant } } }));
    expect(await synchroniser()).toBe("a-jour");
    expect(memoire.get("cuisine")).toBeNull();
    expect((await lireCarnet())["encours:moi"]).toEqual({ v: null, t: maintenant });
  });

  it("une table plus ancienne sur le compte ne remplace pas celle de l'appareil", async () => {
    memoire.set("table", { personnes: 2, majLe: 500 });
    serveur(() => json({ elements: { "table:moi": { v: { personnes: 8 }, t: 10 } } }));
    await synchroniser();
    expect(memoire.get("table")).toMatchObject({ personnes: 2 });
  });

  it("une seule synchronisation à la fois", async () => {
    const appel = serveur(() => json({ elements: {} }));
    await Promise.all([synchroniser(), synchroniser()]);
    expect(appel).toHaveBeenCalledTimes(1);
  });
});
