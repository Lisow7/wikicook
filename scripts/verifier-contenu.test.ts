import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Photo } from "../src/lib/contenu/photos.ts";
import { textes, unitesSeparees, verifierPhotos } from "./verifier-contenu.mts";

describe("vérification du contenu", () => {
  it("ne garde que les textes d'une fiche", () => {
    expect(
      textes({ titre: "Dal", portions: 4, liste: [{ nom: "eau", facultatif: false }] }),
    ).toEqual({
      titre: "Dal",
      liste: { 0: { nom: "eau" } },
    });
  });

  it("repère un nombre séparé de son unité par une espace ordinaire", () => {
    expect(unitesSeparees({ note: "8 min en autocuiseur" })).toHaveLength(1);
    expect(unitesSeparees({ note: "8 min en autocuiseur" })).toEqual([]);
    expect(unitesSeparees({ a: { b: "2 gousses" } })).toEqual([]);
    expect(unitesSeparees({ note: "2 clémentines" })).toEqual([]);
  });

  it("demande à chaque photo sa recette, ses images légères et son crédit", () => {
    const publics = mkdtempSync(join(tmpdir(), "photos-"));
    mkdirSync(join(publics, "photos"));
    const ecrire = (nom: string, ko: number) =>
      writeFileSync(join(publics, "photos", nom), Buffer.alloc(ko * 1024));
    const photo = { slug: "mafe", alt: { fr: "Un mafé et du riz", en: "" } } as Photo;
    ecrire("mafe.webp", 200);
    ecrire("mafe.avif", 120);
    ecrire("mafe-petite.avif", 50);
    expect(verifierPhotos([photo], ["mafe"], publics)).toEqual([]);

    expect(verifierPhotos([photo], [], publics)).toEqual([
      "photos › mafe › aucune recette à cette adresse",
    ]);
    ecrire("mafe.webp", 900);
    ecrire("inconnue.webp", 1);
    expect(verifierPhotos([photo], ["mafe"], publics)).toEqual([
      "photos › mafe › /photos/mafe.webp dépasse 260 Ko",
      "photos › /photos/inconnue.webp n’a pas de crédit dans photos.yaml",
    ]);
    expect(verifierPhotos([{ ...photo, slug: "houmous" }], ["houmous"], publics)).toContain(
      "photos › houmous › /photos/houmous-petite.avif manque : npm run photos",
    );
  });
});
