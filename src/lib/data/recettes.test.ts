import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@sentry/nextjs", () => ({ captureException: () => undefined }));
const { ficheDeLaBase, fichesDeLaBase, fichesDuDepot, fichesOriginales, retireeParAdresse } =
  await import("./recettes");

// Une version lue en base passe par le même schéma que les fichiers (jalon 5).
const dal = fichesDuDepot().find((f) => f.slug === "dal-tadka")!;
const ligne = (contenu: unknown, extra: object = {}) => ({
  region: "asie-du-sud",
  slug: "dal-tadka",
  statut: "to_review",
  contenu,
  ...extra,
});

describe("fiche lue en base", () => {
  it("accepte la version importée et prend le statut calculé par la base", () => {
    const f = ficheDeLaBase(ligne(JSON.parse(JSON.stringify(dal))));
    expect(f?.titre).toBe(dal.titre);
    expect(f?.histoire).toEqual(dal.histoire);
    expect(f?.statut).toBe("a_relire");
    // Une fiche relue en base reste affichée « vérifiée ».
    const verifiee = ficheDeLaBase(
      ligne(JSON.parse(JSON.stringify(dal)), {
        statut: "verified",
        verifiee_le: "2027-01-05T09:00:00+00:00",
        maj_le: "2027-01-06T09:00:00+00:00",
      }),
    );
    expect(verifiee?.statut).toBe("verifiee");
    expect(verifiee?.verifieeLe).toBe("2027-01-05T09:00:00+00:00");
    expect(verifiee?.majLe).toBe("2027-01-06T09:00:00+00:00");
    expect(f).not.toHaveProperty("verifieeLe");
  });

  it("refuse une version invalide, incohérente ou qui ne correspond pas à son adresse", () => {
    const copie = () => JSON.parse(JSON.stringify(dal)) as Record<string, unknown>;
    expect(ficheDeLaBase(ligne({ ...copie(), portions: 0 }))).toBeNull();
    expect(ficheDeLaBase(ligne({ ...copie(), inconnu: 1 }))).toBeNull();
    expect(ficheDeLaBase(ligne(copie(), { slug: "autre" }))).toBeNull();
    expect(ficheDeLaBase(ligne({ ...copie(), histoire: [1] }))).toBeNull();
    // Une étape qui cite un ingrédient absent : incohérence détectée comme pour les fichiers.
    const c = copie() as { temps: { etapes: { texte: string }[] }[] };
    c.temps[0]!.etapes[0]!.texte = "Ajouter {fantome}.";
    expect(ficheDeLaBase(ligne(c))).toBeNull();
    expect(ficheDeLaBase({ region: 1 })).toBeNull();
  });
});

describe("les fiches lues par lots", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  const toutes = fichesDuDepot().map((f) => ({
    region: f.region,
    slug: f.slug,
    statut: "draft",
    contenu: JSON.parse(JSON.stringify(f)) as unknown,
  }));

  function base(panneAuLot?: number, decalage = 0) {
    vi.stubEnv("SUPABASE_URL", "http://base.test");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "cle");
    const tailles: number[] = [];
    vi.stubGlobal("fetch", (adresse: string, options: { next?: { revalidate?: number } }) => {
      // Sans durée, l'import des fiches ne se verrait jamais en ligne.
      expect(options.next?.revalidate).toBe(86400);
      const p = new URL(adresse).searchParams;
      const debut = Math.max(0, Number(p.get("offset")) - decalage);
      const lot = JSON.stringify(toutes.slice(debut, debut + Number(p.get("limit"))));
      tailles.push(Buffer.from(lot).toString("base64").length);
      return Promise.resolve(
        tailles.length === panneAuLot ? new Response("", { status: 500 }) : new Response(lot),
      );
    });
    return tailles;
  }

  it("les réunit toutes, sans qu'un lot dépasse ce que Next.js écrit d'un seul coup", async () => {
    const tailles = base();
    const lues = await fichesDeLaBase();
    expect(lues?.map((f) => f.slug)).toEqual(toutes.map((f) => f.slug));
    expect(tailles.length).toBeGreaterThan(1);
    expect(Math.max(...tailles)).toBeLessThan(400 * 1024);
  });

  it("deux lots qui se chevauchent : aucune fiche en double", async () => {
    base(undefined, 1);
    const slugs = (await fichesDeLaBase())?.map((f) => `${f.region}/${f.slug}`) ?? [];
    expect(slugs.length).toBeGreaterThan(90);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("un lot en panne : les fichiers du dépôt servent, jamais une partie des fiches", async () => {
    base(2);
    expect(await fichesDeLaBase()).toBeNull();
  });

  it("une recette retirée quitte les listes, même si son fichier est encore là", async () => {
    vi.stubEnv("SUPABASE_URL", "http://base.test");
    vi.stubEnv("SUPABASE_PUBLISHABLE_KEY", "cle");
    vi.stubGlobal("fetch", (adresse: string) =>
      Promise.resolve(
        adresse.includes("recettes_retirees")
          ? new Response(
              JSON.stringify([
                {
                  region: "asie-du-sud",
                  slug: "dal-tadka",
                  titre: "Dal tadka",
                  motif: "copie",
                  le: "2027-01-14T10:00:00Z",
                },
                { region: "asie-du-sud", slug: "autre", motif: "inconnu" },
              ]),
            )
          : new Response("", { status: 500 }),
      ),
    );
    const slugs = (await fichesOriginales()).map((f) => f.slug);
    expect(slugs).not.toContain("dal-tadka");
    expect(slugs.length).toBe(toutes.length - 1);
    expect((await retireeParAdresse("fr", "asie-du-sud", "dal-tadka"))?.motif).toBe("copie");
    expect(await retireeParAdresse("fr", "asie-du-sud", "autre")).toBeNull();
  });
});
