import { describe, expect, it } from "vitest";
import { incoherences, schemaFiche } from "@/lib/contenu/schema";
import { FICHE_ESSAI } from "./exemples";

describe("bac à sable", () => {
  it("la fiche d'essai suit les règles des vraies fiches", () => {
    expect(incoherences(schemaFiche.parse(FICHE_ESSAI))).toEqual([]);
  });
});
