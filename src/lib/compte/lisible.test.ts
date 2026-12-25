import { describe, expect, it } from "vitest";
import { createTranslator } from "next-intl";
import messages from "../../../messages/fr.json";
import type { MesDonnees } from "./export";
import { echapper, pageLisible, type Traduire } from "./lisible";

const t = createTranslator({ locale: "fr", messages });
const traduire: Traduire = (cle, valeurs) => t(cle as Parameters<typeof t>[0], valeurs as never);
const page = (d: Partial<MesDonnees>, evite = "") =>
  pageLisible(
    {
      format: "wikicook-donnees",
      version: 2,
      exporteLe: "2026-12-25T10:00:00Z",
      appareil: {},
      compte: null,
      ...d,
    },
    "fr",
    traduire,
    evite,
  );

const DAL = { titre: "Dal tadka", region: "asie-du-sud", slug: "dal-tadka" };

describe("mes données, à lire", () => {
  it("écrit en clair le compte, le carnet, les modifications et les signalements", () => {
    const html = page({
      compte: {
        compte: { email: "lina@exemple.test", cree_le: "2026-01-02T00:00:00Z" },
        profil: { pseudo: "Lina", emails: { signalement: true, modifications: false } },
        connexions: [{ fournisseur: "google", email: "lina@exemple.test" }],
        carnet: [{ cle: "favori:asie-du-sud/dal-tadka", v: { ...DAL, ajouteLe: 1 }, t: 5 }],
        modifications: [{ titre: "Dal tadka", statut: "pending", cree_le: "2026-12-24T00:00:00Z" }],
        signalements: [{ numero: 12, slug: "dal-tadka", statut: "received", ecrit: "2 oignons" }],
        notes: [{ slug: "dal-tadka", etoiles: 4 }],
        demandes: [{ nom: "Pierogi", statut: "listed", cree_le: "2026-12-25T00:00:00Z" }],
      },
    });
    expect(html).toContain("<dd>Lina</dd>");
    expect(html).toContain("2 janvier 2026");
    expect(html).toContain("Google, lina@exemple.test");
    expect(html).toContain("<li>Dal tadka, 1 janvier 1970</li>");
    expect(html).toContain("24 décembre 2026");
    expect(html).toContain("2 oignons");
    expect(html).toContain("<li>Pierogi, À l’ardoise, 25 décembre 2026</li>");
    // Une clé de traduction oubliée se verrait dans la page.
    expect(html).not.toMatch(/Lisible\.|Participation\./);
    expect(html).not.toContain("undefined");
  });

  it("réunit le carnet du compte et celui de l'appareil sans doublon", () => {
    const favori = { v: { ...DAL, ajouteLe: 1 }, t: 5 };
    const html = page({
      appareil: { carnet: { "favori:asie-du-sud/dal-tadka": favori } },
      compte: { carnet: [{ cle: "favori:asie-du-sud/dal-tadka", ...favori }] },
    });
    expect(html.match(/Dal tadka/g)).toHaveLength(1);
  });

  it("sans compte : seulement l'appareil, allergies comprises", () => {
    const html = page({ appareil: { table: { personnes: 5 } } }, "Végan, Gluten");
    expect(html).toContain("<dd>5</dd>");
    expect(html).toContain("Végan, Gluten");
    expect(html).not.toContain(messages.Lisible.emailSignalement);
  });

  it("dit quand le fichier est incomplet", () => {
    expect(page({ compte: { incomplet: true } })).toContain(echapper(messages.Lisible.incomplet));
    expect(page({ compte: {} })).not.toContain(echapper(messages.Lisible.incomplet));
  });

  it("ne laisse aucun texte devenir du code", () => {
    const html = page({
      compte: {
        profil: { pseudo: '<img src=x onerror="alert(1)">' },
        signalements: [{ numero: 1, statut: "received", explication: "<script>alert(1)</script>" }],
      },
    });
    expect(html).not.toMatch(/<img|<script/);
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
  });
});
