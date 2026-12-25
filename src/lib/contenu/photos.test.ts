import { describe, expect, it } from "vitest";
import { adresseDePhoto, lirePhotos } from "./photos";

const PHOTO = `
- slug: chakchouka
  auteur: Camille Exemple
  titre: Chakchouka du dimanche
  licence: CC BY-SA 4.0
  lien_licence: https://creativecommons.org/licenses/by-sa/4.0
  page: https://commons.wikimedia.org/wiki/File:Chakchouka.jpg
  alt:
    fr: Quatre œufs dans une sauce tomate, dans une poêle
    en: Four eggs in tomato sauce, in a pan
`;

describe("photos des plats", () => {
  it("lit une photo et son crédit, centrée si rien n'est dit", () => {
    expect(lirePhotos(PHOTO)).toMatchObject([{ slug: "chakchouka", centre: [50, 50], zoom: 1 }]);
    expect(lirePhotos("[]\n")).toEqual([]);
    expect(lirePhotos("# Rien encore\n")).toEqual([]);
  });

  it("refuse une licence qui n'est pas libre, ou un crédit incomplet", () => {
    expect(() => lirePhotos(PHOTO.replace("CC BY-SA 4.0", "CC BY-NC 4.0"))).toThrow(/pas libre/);
    expect(() => lirePhotos(PHOTO.replace(/ {2}auteur: .*\n/, ""))).toThrow(/auteur/);
    expect(() => lirePhotos(PHOTO.replace("https://commons", "http://commons"))).toThrow(/page/);
    expect(() => lirePhotos(PHOTO.replace(/ {4}en: .*\n/, ""))).toThrow(/alt/);
    expect(() => lirePhotos(`${PHOTO}  en_plus:\n    fr: du persil\n`)).toThrow(/en_plus/);
  });

  it("refuse deux photos pour la même recette", () => {
    expect(() => lirePhotos(PHOTO + PHOTO)).toThrow(/deux photos/);
  });

  it("range chaque image à son adresse", () => {
    expect(adresseDePhoto("mafe", "grande")).toBe("/photos/mafe.avif");
    expect(adresseDePhoto("mafe", "petite")).toBe("/photos/mafe-petite.avif");
    expect(adresseDePhoto("mafe", "secours")).toBe("/photos/mafe.webp");
  });
});
