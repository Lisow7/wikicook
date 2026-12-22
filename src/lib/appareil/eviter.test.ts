import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { REGIMES } from "@/lib/domain/etiquettes";
import { lireMots } from "./eviter";

describe("lireMots", () => {
  it("sépare le régime des allergènes, dans l'ordre du règlement", () => {
    expect(lireMots("lait gluten vegan", ALLERGENES)).toEqual({
      regime: "vegan",
      allergenes: ["gluten", "lait"],
    });
  });

  it("rien de retenu, ou une valeur abîmée : la table n'évite rien", () => {
    const rien = { regime: null, allergenes: [] };
    expect(lireMots(null, ALLERGENES)).toEqual(rien);
    expect(lireMots("", ALLERGENES)).toEqual(rien);
    expect(lireMots("<b> glutenn", ALLERGENES)).toEqual(rien);
  });
});

describe("styles/table.css", () => {
  const css = readFileSync(join(process.cwd(), "src", "styles", "table.css"), "utf8");

  it.each([...ALLERGENES, ...REGIMES])("sait allumer « %s »", (mot) => {
    expect(css).toContain(`:root[data-table~="${mot}"] [data-pas-pour~="${mot}"]`);
  });
});
