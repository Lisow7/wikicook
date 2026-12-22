import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { fautes } from "../../../scripts/verifier-typo.mts";
import { ancre, blocs, enLigne, lirePageFixe, PAGES_FIXES } from "./pagesFixes";

describe("pages fixes", () => {
  it("lit le gras, l'italique et les liens", () => {
    expect(enLigne("Un **mot [lien](/fr/conditions)** et *Bacillus*.")).toEqual([
      { t: "texte", v: "Un " },
      {
        t: "gras",
        v: [
          { t: "texte", v: "mot " },
          { t: "lien", v: "lien", href: "/fr/conditions" },
        ],
      },
      { t: "texte", v: " et " },
      { t: "italique", v: "Bacillus" },
      { t: "texte", v: "." },
    ]);
  });

  it("lit aussi l'italique _ de Prettier", () => {
    expect(enLigne("une _Bacillus cereus_ ici")[1]).toEqual({
      t: "italique",
      v: "Bacillus cereus",
    });
  });

  it("refuse un lien dangereux", () => {
    expect(() => enLigne("[x](javascript:alert(1))")).toThrow();
    expect(() => enLigne("[x](http://exemple.test)")).toThrow();
    expect(enLigne("[x](mailto:contact@wikicook.fr)")[0]).toMatchObject({ t: "lien" });
  });

  it("découpe titres, listes et paragraphes", () => {
    const b = blocs(
      "## Qui nous aide\n\nUn texte\nsur deux lignes.\n\n- un\n- deux\n\n1. premier\n2. second\n\n### Sous-titre",
    );
    expect(b.map((x) => x.t)).toEqual(["h2", "p", "ul", "ol", "h3"]);
    expect(b[0]).toMatchObject({ id: "qui-nous-aide" });
    expect(b[1]).toEqual({ t: "p", v: [{ t: "texte", v: "Un texte sur deux lignes." }] });
  });

  it("fait des ancres sans accents", () => {
    expect(ancre("Âge et données")).toBe("age-et-donnees");
  });

  it("refuse une page sans en-tête", () => {
    expect(() => lirePageFixe("## Titre")).toThrow();
    const futur =
      "---\ntitre: Titre\ndescription: Une description assez longue.\nmaj: 2999-01-01\n---\n\nTexte.";
    expect(() => lirePageFixe(futur)).toThrow(/futur/);
  });

  it.each(PAGES_FIXES)("%s : en-tête valide et typographie française", (id) => {
    const source = readFileSync(join(process.cwd(), "content", "pages", "fr", `${id}.md`), "utf8");
    const page = lirePageFixe(source);
    expect(page.blocs.length).toBeGreaterThan(0);
    const sansLiens = (t: string) => t.replace(/\((https?|mailto):[^)]*\)/g, "");
    const corps = source.split(/^---$/m)[2] ?? "";
    const textes = [
      corps,
      page.entete.titre,
      page.entete.description,
      page.entete.alerte ?? "",
      ...(page.entete.essentiel ?? []),
    ];
    expect(fautes(Object.fromEntries(textes.map((t, i) => [`${id}.${i}`, sansLiens(t)])))).toEqual(
      [],
    );
  });

  it.each(PAGES_FIXES)("%s : version anglaise valide, liens vers les pages anglaises", (id) => {
    const source = readFileSync(join(process.cwd(), "content", "pages", "en", `${id}.md`), "utf8");
    const page = lirePageFixe(source);
    expect(page.blocs.length).toBeGreaterThan(0);
    // Liens vers les pages anglaises, ou vers une page qui n'existe qu'en français (le dire).
    const liens = [...source.matchAll(/\]\((\/[^)]*)\)/g)].map((m) => m[1] ?? "");
    for (const lien of liens) {
      if (lien.startsWith("/fr/")) expect(source).toMatch(/French version|in French/);
      else expect(lien).toMatch(/^\/en\//);
    }
    // Pas d'espaces insécables à la française dans le texte anglais.
    expect(source).not.toMatch(/[\u00a0\u202f]/);
  });
});
