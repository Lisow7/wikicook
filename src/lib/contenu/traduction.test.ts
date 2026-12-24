import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { choixMinuteurs } from "@/lib/domain/cuisine";
import { couperGuet, segmenterEtape } from "@/lib/domain/doses";
import { attentionDe, lireConservation, notePour } from "@/lib/domain/etiquettes";
import { lieuxDe, saisonCourte } from "@/lib/domain/mot";
import { ALLERGENES, schemaEntree } from "./lexique";
import { lireFiches } from "./lire";
import { lireLexique } from "./lireLexique";
import { lireTraductions } from "./lireTraductions";
import { dosesDe, incoherences, schemaFiche, type Fiche } from "./schema";
import { parcourirEntree, parcourirFiche, traduireEntree, traduireFiche } from "./traduction";

const contenu = (nom: string) => join(process.cwd(), "content", nom);
const fiches = lireFiches(contenu("seed"));
const { entrees } = lireLexique(contenu("lexique"));
const traductions = lireTraductions(contenu("traductions/en"));
const textes = (adresse: string) => traductions.get(adresse) ?? new Map<string, string>();
const adresseDe = (f: Fiche) => `recettes/${f.region}/${f.slug}`;

/** Les nombres d'un texte : une dose, une durée ou une température ne se traduit pas. */
const nombres = (texte: string) =>
  (
    texte
      .replace(/(\d),(\d)/g, "$1.$2")
      .replace(/\d+th\b/g, "")
      .match(/\d+(\.\d+)?|[½¼¾]/g) ?? []
  ).sort();

describe("traductions anglaises du dépôt", () => {
  it("couvrent toutes les fiches et tous les mots, sans texte en trop", () => {
    const manques: string[] = [];
    const lire = (adresse: string, parcourir: (t: (x: string) => string) => unknown) => {
      const attendus = new Set<string>();
      parcourir((texte) => {
        attendus.add(texte);
        return texte;
      });
      const presents = textes(adresse);
      for (const x of attendus) if (!presents.has(x)) manques.push(`${adresse} : ${x}`);
      for (const x of presents.keys())
        if (!attendus.has(x)) manques.push(`${adresse}, en trop : ${x}`);
    };
    for (const f of fiches) lire(adresseDe(f), (t) => parcourirFiche(f, t));
    for (const e of entrees) lire(`lexique/${e.slug}`, (t) => parcourirEntree(e, t));
    expect(manques).toEqual([]);
    expect(traductions.size).toBe(fiches.length + entrees.length);
  });

  it("gardent les doses, les nombres et la typographie anglaise", () => {
    for (const [adresse, paires] of traductions)
      for (const [fr, en] of paires) {
        expect(dosesDe(en).sort(), `${adresse} : ${fr}`).toEqual(dosesDe(fr).sort());
        expect(nombres(en), `${adresse} : ${fr}`).toEqual(nombres(fr));
        expect(en, adresse).not.toMatch(/['"«»]|\s[?!:;]|\d (g|cl|ml|min|h|°C|tsp|tbsp)\b/);
      }
  });

  it.each(fiches.map((f) => [f.slug, f] as const))("%s : mêmes repères et étiquettes", (_, f) => {
    const en = traduireFiche(f, textes(adresseDe(f)))!;
    const entete: Partial<Fiche> = { ...en };
    delete entete.histoire;
    expect(incoherences(schemaFiche.parse(entete))).toEqual([]);
    expect(en).toMatchObject({ langue: "en", statut: "a_relire" });
    const durees = (x: Fiche) => x.conservation.map((c) => lireConservation(c).durees);
    expect(durees(en)).toEqual(durees(f));
    expect(en.conseils.map(attentionDe)).toEqual(f.conseils.map(attentionDe));
    const etapes = (x: Fiche) =>
      x.temps.flatMap((t) =>
        t.etapes.map((e) => ({
          guet: couperGuet(segmenterEtape(e.texte, new Map(), 1, x.langue)) !== null,
          minutes: choixMinuteurs(e).map((c) => c.minutes),
        })),
      );
    expect(etapes(en)).toEqual(etapes(f));
  });

  it.each(entrees.map((e) => [e.slug, e] as const))("%s : mêmes étiquettes", (_, e) => {
    const en = traduireEntree(e, textes(`lexique/${e.slug}`))!;
    schemaEntree.parse(en);
    expect(lieuxDe(en.conservation ?? "")).toEqual(lieuxDe(e.conservation ?? ""));
    expect(!saisonCourte(en.saison ?? "")).toBe(!saisonCourte(e.saison ?? ""));
    for (const a of ALLERGENES) expect(!notePour(en, a), a).toBe(!notePour(e, a));
  });
});

describe("tout ou rien", () => {
  const f = fiches[0]!;
  it("rend l'original dès qu'un texte français a changé", () => {
    expect(traduireFiche({ ...f, accroche: "Autre chose." }, textes(adresseDe(f)))).toBeNull();
  });
  it("ne garde jamais le tampon « Vérifiée » de l'original", () => {
    const en = traduireFiche({ ...f, verifieeLe: "2027-01-05" }, textes(adresseDe(f)));
    expect(en).not.toHaveProperty("verifieeLe");
  });
});
