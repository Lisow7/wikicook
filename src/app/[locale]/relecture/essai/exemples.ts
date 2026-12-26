import type { FicheJson } from "@/lib/domain/edition";
import type { Boite } from "../types";

/** La fiche inventée du bac à sable : jamais dans la base, ni dans content/. */
export const FICHE_ESSAI: FicheJson = {
  slug: "soupe-d-essai",
  langue: "fr",
  titre: "Soupe d’essai",
  region: "europe",
  origine: ["Nulle part"],
  type: "plat",
  statut: "brouillon",
  accroche: "Une fiche inventée, pour s’entraîner.",
  portions: 4,
  preparation_min: 10,
  cuisson_min: 30,
  niveau: "facile",
  prix: 1,
  ingredients: [
    {
      groupe: "La soupe",
      liste: [
        {
          id: "oignon",
          nom: "oignon",
          pluriel: "oignons",
          elision: true,
          quantite: 2,
          unite: "piece",
        },
        { id: "sel", nom: "sel", quantite: 3, unite: "c_soupe" },
      ],
    },
  ],
  temps: [
    {
      titre: "La soupe",
      duree_min: 40,
      etapes: [
        { texte: "Faire revenir {oignon} à feu doux, jusqu’à ce qu’ils soient translucides." },
        { texte: "Couvrir d’eau, ajouter {sel} et laisser mijoter.", duree_min: 30 },
      ],
    },
  ],
  sources: [
    {
      titre: "Livre inventé",
      auteur: "Personne",
      url: "https://exemple.test/soupe",
      niveau: "C",
      consulte_le: "2026-12-24",
    },
  ],
};

export const MON_ESSAI = "mon-essai";

/** La boîte d'essai au départ : une proposition, un signalement et une recette demandée, inventés. */
export function boiteEssai(maintenant: Date): Boite {
  const ilYA = (heures: number) =>
    new Date(maintenant.getTime() - heures * 3_600_000).toISOString();
  const fiche = { region: "", slug: "", titre: String(FICHE_ESSAI.titre) };
  return {
    propositions: [
      {
        ...fiche,
        id: "essai-proposition",
        auteur: "Camille",
        motif: "Ça suffit à la cocotte.",
        categories: ["cuisson"],
        alertes: [],
        urgence: 2,
        statut: "pending",
        cree_le: ilYA(26),
        a_jour: true,
        a_moi: false,
        changements: [{ cle: "info:cuisson_min", genre: "info", avant: 30, apres: 25 }],
      },
    ],
    signalements: [
      {
        ...fiche,
        id: "essai-signalement",
        code: "",
        genre: "error",
        cible: "ingredient:sel",
        type: "quantite",
        ecrit: "3 c. à soupe",
        juste: "3 pincées",
        comment: ["cuisine"],
        explication: null,
        nom: null,
        email: null,
        bandeau: false,
        statut: "received",
        cree_le: ilYA(2),
      },
    ],
    fiches: [],
    total: 0,
    directes: [],
    mesures: [],
    admin: false,
    demandes: [
      {
        id: "essai-demande",
        nom: "Gâteau au yaourt de mamie",
        pays: null,
        statut: "pending",
        voix: 1,
        cree_le: ilYA(26),
        proche: null,
        proche_nom: null,
        recette: null,
        recette_nom: null,
      },
    ],
  };
}
