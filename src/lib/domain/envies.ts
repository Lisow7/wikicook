/**
 * Ce que « Surprends-moi » lit dans une recette, au moment de construire la page : les envies
 * auxquelles elle répond et une bonne raison de la faire.
 */
import { entreeDe, type Fiche } from "../contenu/schema.ts";
import { ATTENTE_MAX, dureesDe, estRapide, RAPIDE_MAX } from "./choix.ts";
import { ENVIES, type Envie } from "./surprise.ts";

/** Ce qui se cuisine pour ce soir : ni une sauce de base, ni un accompagnement seul. */
export const TYPES_SURPRISE: readonly Fiche["type"][] = ["entree", "plat", "dessert"];

/** Mots du lexique qui font un plat relevé, à eux seuls. Le piment de la Jamaïque n'en est pas un. */
export const PIMENTS = [
  "doubanjiang",
  "gochugaru",
  "gochujang",
  "pate-de-curry-vert",
  "pate-de-piment-grille",
  "piment-antillais",
  "piment-de-cayenne",
  "piment-en-poudre",
  "piment-rouge",
  "piment-rouge-seche",
  "piment-vert",
  "sambal-oelek",
];

type Lue = Pick<
  Fiche,
  "preparation_min" | "cuisson_min" | "temps" | "ingredients" | "mots_cles" | "type"
>;

const releve = (fiche: Lue) =>
  fiche.ingredients.some((g) =>
    g.liste.some(
      (i) =>
        PIMENTS.includes(entreeDe(i)) &&
        !i.facultatif &&
        // Une pincée parfume sans piquer.
        i.unite !== "pincee" &&
        !(i.unite === "c_cafe" && i.quantite < 1),
    ),
  );

/** Les envies auxquelles répond une recette, lues dans sa version française. */
export function enviesDe(fiche: Lue): Envie[] {
  const durees = dureesDe(fiche);
  const gestes = fiche.temps.flatMap((t) => t.etapes.map((e) => e.texte)).join(" ");
  const repond: Record<Envie, boolean> = {
    vite: estRapide(durees),
    mijote: fiche.cuisson_min >= 45 && /mijot/i.test(gestes) && !/enfourn|au four/i.test(gestes),
    frais:
      fiche.cuisson_min === 0 ||
      (fiche.cuisson_min <= 10 && durees.attente >= 60) ||
      fiche.mots_cles.some((m) => /sans cuisson|\bcru\b|\bfroide?\b/i.test(m)),
    releve: releve(fiche),
  };
  return ENVIES.filter((e) => repond[e]);
}

/** Une bonne raison de le faire : la clé du texte et ses durées, en minutes. */
export function raisonDe(fiche: Lue, envies: readonly Envie[]) {
  const { preparation_min: preparation, cuisson_min: cuisson } = fiche;
  const { minutes, attente } = dureesDe(fiche);
  const cle =
    attente > ATTENTE_MAX
      ? cuisson
        ? "attente"
        : "sansCuireAttente"
      : !cuisson
        ? "sansCuire"
        : minutes <= RAPIDE_MAX
          ? "vite"
          : envies.includes("mijote")
            ? "mijote"
            : preparation <= 15
              ? "courte"
              : "enTout";
  return { cle, minutes, preparation, cuisson, attente } as const;
}
