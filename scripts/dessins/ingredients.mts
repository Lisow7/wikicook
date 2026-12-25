/** Ingrédients à toucher sur l'accueil (« Qu'avez-vous sous la main ? »), un par mot du lexique. */
import {
  OMBRE,
  bol,
  cercle,
  entre,
  forme,
  grainsDeRiz,
  graine,
  ovale,
  poisChiche,
  poser,
  semer,
  tache,
  trait,
} from "./pieces.mts";

const DESSINS: Record<string, () => string> = {
  oeuf: () =>
    ovale(5, 10, 52, 66, OMBRE, 18) +
    ovale(0, 0, 52, 66, "#e9b98a", 18) +
    ovale(-4, -6, 42, 54, "#f3cda3", 18) +
    ovale(-16, -28, 12, 18, "#fff", 30, 'opacity=".5"'),
  tomate: () =>
    cercle(4, 8, 70, OMBRE) +
    cercle(0, 0, 70, "#c92f1e") +
    cercle(-5, -6, 58, "#e0452d") +
    ovale(-30, -34, 15, 8, "#fff", -40, 'opacity=".45"') +
    [0, 72, 144, 216, 288]
      .map((a) => poser(2, 0, a, forme("M0 -6C14 -12 28 -8 40 2C26 6 12 8 0 6Z", "#3c7d34")))
      .join("") +
    cercle(2, 0, 6, "#28592a"),
  oignon: () =>
    forme(
      "M0 -82C6 -58 14 -56 34 -46C66 -28 72 18 44 46C22 66 -22 66 -44 46C-72 18 -66 -28 -34 -46C-14 -56 -6 -58 0 -82Z",
      OMBRE,
      'transform="translate(4 9)"',
    ) +
    forme(
      "M0 -82C6 -58 14 -56 34 -46C66 -28 72 18 44 46C22 66 -22 66 -44 46C-72 18 -66 -28 -34 -46C-14 -56 -6 -58 0 -82Z",
      "#c98232",
    ) +
    forme(
      "M0 -76C4 -56 10 -52 22 -44C48 -24 50 20 26 50C10 58 -20 58 -36 42C-58 16 -52 -26 -26 -42C-10 -52 -4 -56 0 -76Z",
      "#e0a04c",
    ) +
    trait("M-2 -54C-40 -24 -40 24 -8 58M4 -54C36 -22 34 28 8 58M0 -58V56", "#b06d22", 3) +
    trait("M-10 60L-14 70M0 60V72M9 60L13 70", "#8f6a3c", 3),
  riz: () =>
    bol("#23344c", "#16243a", "#f3ecdc") +
    forme(tache(66, 0.05), "#fffdf6") +
    grainsDeRiz(130, 70, ["#ece3ce", "#fff", "#ddd2b8"], 7.5),
  "pois-chiche": () =>
    bol("#8f4478", "#6d3059", "#c99a52") + semer(48, 70, 14.5, (x, y) => poisChiche(x, y)),
  "pomme-de-terre": () =>
    forme(tache(70, 0.08, 9, 4, 8, 0.78), OMBRE) +
    poser(
      0,
      0,
      -18,
      forme(
        "M-72 4C-74 -34 -34 -56 6 -52C48 -50 78 -26 72 10C68 46 22 56 -14 50C-46 48 -70 36 -72 4Z",
        "#c39552",
      ) +
        forme(
          "M-62 0C-62 -32 -30 -46 6 -44C40 -42 62 -22 58 4C54 32 16 42 -14 38C-42 36 -60 26 -62 0Z",
          "#d8b06d",
        ) +
        semer(12, 46, 20, (x, y) => ovale(x, y * 0.7, 3.6, 1.8, "#c09655", entre(0, 90))),
    ),
  poulet: () =>
    poser(
      0,
      0,
      40,
      forme(
        "M-70 -6C-66 -44 -14 -50 14 -28C28 -16 40 -12 56 -10L78 -20C90 -22 94 -8 86 -2C94 6 88 18 76 14L54 8C36 10 24 24 8 34C-22 50 -72 34 -70 -6Z",
        OMBRE,
        'transform="translate(8 5)"',
      ) +
        forme("M50 -9L78 -20C90 -22 94 -8 86 -2C94 6 88 18 76 14L50 8Z", "#f3e8d2") +
        forme(
          "M-70 -6C-66 -44 -14 -50 14 -28C28 -16 40 -12 58 -9V8C36 10 24 24 8 34C-22 50 -72 34 -70 -6Z",
          "#b5651f",
        ) +
        forme(
          "M-62 -8C-56 -38 -14 -42 8 -24C22 -12 34 -8 46 -6C28 2 18 12 2 22C-22 34 -62 26 -62 -8Z",
          "#d08431",
        ) +
        trait("M-46 -14C-38 -28 -18 -30 -4 -22", "#fff", 5, 'opacity=".4"'),
    ),
  citron: () =>
    forme(
      "M-82 0C-70 -8 -66 -40 -24 -48C20 -56 58 -34 66 -8C70 -2 78 -2 82 2C76 8 70 8 66 12C54 40 14 52 -24 46C-62 40 -70 8 -82 0Z",
      OMBRE,
      'transform="rotate(-25) translate(1 9)"',
    ) +
    poser(
      0,
      0,
      -25,
      forme(
        "M-82 0C-70 -8 -66 -40 -24 -48C20 -56 58 -34 66 -8C70 -2 78 -2 82 2C76 8 70 8 66 12C54 40 14 52 -24 46C-62 40 -70 8 -82 0Z",
        "#e8bd22",
      ) +
        forme(
          "M-66 -4C-58 -34 -22 -42 6 -40C38 -36 56 -18 56 0C40 24 0 34 -28 30C-54 26 -64 12 -66 -4Z",
          "#f7d84a",
        ) +
        ovale(-24, -24, 18, 7, "#fff", -14, 'opacity=".5"'),
    ),
};

/** Chaque dessin, prêt à mettre dans une balise <svg> de -100 à 100. */
export const INGREDIENTS = Object.entries(DESSINS).map(([slug, dessiner]) => {
  graine(slug);
  return { slug, svg: dessiner() };
});
