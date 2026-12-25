/**
 * Un dessin par recette (même `slug`), fidèle à sa liste d'ingrédients : on ne montre jamais un
 * aliment que la fiche ne cite pas. Ajouter un plat : une ligne ici, puis `npm run dessins`.
 */
import {
  OMBRE,
  assiette,
  bol,
  cercle,
  ciboule,
  coriandre,
  des,
  entre,
  feuille,
  forme,
  gouttesDHuile,
  grainsDeRiz,
  graine,
  herbesHachees,
  oeuf,
  ovale,
  parmi,
  pave,
  piment,
  poele,
  poisChiche,
  poser,
  poulet,
  quartierDeCitron,
  rondelle,
  semer,
  tache,
  trait,
} from "./pieces.mts";

/** Un nid de spaghettis : des arcs de cercle, chacun avec son bord plus foncé. */
const spaghettis = (nombre: number) =>
  Array.from({ length: nombre }, (_, i) => {
    const r = 10 + (i % 10) * 5;
    const angle = entre(0, 360);
    const fin = entre(1.6, 3.2);
    const arc = `M${r} 0A${r} ${r} 0 0 1 ${(r * Math.cos(fin)).toFixed(1)} ${(r * Math.sin(fin)).toFixed(1)}`;
    return poser(
      entre(-5, 5),
      entre(-5, 5),
      angle,
      trait(arc, "#b97c22", 5.4) + trait(arc, parmi(["#f6d27c", "#efc263", "#fbe09a"]), 3.8),
    );
  }).join("");

const DESSINS: Record<string, () => string> = {
  "dal-tadka": () =>
    bol("#2f7f86", "#1f5f66", "#e9ab2c") +
    forme(tache(60, 0.08), "#f2bd45") +
    trait(
      "M-44 10C-40 -34 14 -50 38 -20C56 6 20 40 -8 28C-26 18 -14 -8 8 -4",
      "#c2551b",
      9,
      'opacity=".75"',
    ) +
    trait("M-44 10C-40 -34 14 -50 38 -20C56 6 20 40 -8 28", "#e2832c", 3) +
    gouttesDHuile(12, 70, "#d0651f") +
    semer(34, 62, 6, (x, y) => ovale(x, y, 2.7, 1, "#5d3512", entre(0, 180))) +
    piment(-22, -30, -24, 1.05) +
    piment(26, 30, 28, 1) +
    coriandre(34, -34) +
    coriandre(-34, 34, 1.1) +
    coriandre(4, 4, 0.9),
  "chana-masala": () =>
    bol("#d8b48a", "#a97f55", "#b4501d") +
    forme(tache(66, 0.07), "#c8652a") +
    semer(26, 68, 16.5, (x, y) => poisChiche(x, y)) +
    gouttesDHuile(8, 66, "#8f3512", [1.5, 3]) +
    coriandre(-8, -6, 1.2) +
    coriandre(20, 14, 1) +
    coriandre(-30, 24, 0.9) +
    quartierDeCitron(46, -44, 40),
  mafe: () =>
    assiette("#f3ead9", "#ddcfb6", "#994920") +
    forme(tache(58, 0.07, 12, -22, 0, 1.05), "#fffdf5") +
    grainsDeRiz(70, 50, ["#efe8d8", "#e4dac4", "#fff"], 6, { x: -24 }) +
    forme(tache(47, 0.1, 11, 24, 6, 1.1), "#8f4a1c") +
    forme(tache(42, 0.1, 11, 22, 3, 1.1), "#a85a24") +
    poulet(12, -18, "#c98343", 1.1) +
    poulet(38, 8, "#bf7638", 1.15) +
    poulet(12, 26, "#c98343") +
    rondelle(38, -20, 8, "#ee8a2b", "#d06f17") +
    rondelle(24, 8, 7.5, "#ee8a2b", "#d06f17") +
    rondelle(34, 34, 8, "#ee8a2b", "#d06f17") +
    poser(-4, 4, -50, feuille("#5f7d3a", "#3f5a22", 26)),
  chakchouka: () =>
    poele("#c23a1a") +
    forme(tache(68, 0.06), "#d64d22") +
    semer(22, 70, 15, (x, y) =>
      poser(
        x,
        y,
        entre(0, 180),
        trait("M-9 0Q0 -6 9 0", parmi(["#b32a14", "#e9772d", "#e6a02c"]), 5),
      ),
    ) +
    oeuf(-28, -28, 25) +
    oeuf(30, -22, 24) +
    oeuf(-20, 32, 24) +
    oeuf(34, 32, 23) +
    coriandre(2, 2, 1.1) +
    coriandre(-54, 6, 0.8) +
    coriandre(8, -54, 0.8) +
    coriandre(8, 56, 0.8),
  "riz-jollof": () =>
    assiette("#fdfaf3", "#e9e0cf", "#00774b") +
    forme(tache(62, 0.06), "#c9481a") +
    forme(tache(56, 0.08), "#dd5d22") +
    grainsDeRiz(150, 57, ["#f08a3c", "#e8702a", "#f5a254", "#c64a18"], 6) +
    semer(5, 44, 24, (x, y) =>
      poser(x, y, entre(0, 180), trait("M-10 0Q0 -8 10 0", "#a81f14", 5)),
    ) +
    rondelle(
      -30,
      -26,
      11,
      "#e4482f",
      "#b92617",
      cercle(-33, -27, 2.4, "#f6b48a") +
        cercle(-27, -28, 2.2, "#f6b48a") +
        cercle(-30, -22, 2.3, "#f6b48a"),
    ) +
    rondelle(
      -12,
      -36,
      11,
      "#e4482f",
      "#b92617",
      cercle(-15, -37, 2.4, "#f6b48a") +
        cercle(-9, -38, 2.2, "#f6b48a") +
        cercle(-12, -32, 2.3, "#f6b48a"),
    ) +
    poser(22, 16, -30, feuille("#6d8a45", "#45602a", 28)),
  "chili-con-carne": () =>
    bol("#40464d", "#2a2f35", "#7c2413") +
    forme(tache(68, 0.06), "#94301a") +
    semer(46, 68, 8, (x, y) =>
      cercle(x, y, entre(3, 5), parmi(["#6b2b14", "#7d3b1d", "#a5401f"])),
    ) +
    semer(17, 64, 19, (x, y) => {
      const t = entre(0, 360);
      return (
        poser(
          x + 1,
          y + 2.5,
          t,
          forme(
            "M-10 -1C-9 -8 9 -8 10 -1C10 5 5 5 3 2Q0 0 -3 2C-5 5 -10 5 -10 -1Z",
            "rgba(0,0,0,.3)",
          ),
        ) +
        poser(
          x,
          y,
          t,
          forme("M-10 -1C-9 -8 9 -8 10 -1C10 5 5 5 3 2Q0 0 -3 2C-5 5 -10 5 -10 -1Z", "#5a1018") +
            trait("M-5 -4Q0 -6 4 -4.5", "#fff", 1.6, 'opacity=".5"'),
        )
      );
    }) +
    des(9, 60, ["#d8432a", "#e25a35"], 9, 22),
  guacamole: () =>
    cercle(4, 8, 93, OMBRE) +
    cercle(0, 0, 92, "#6a6c6e") +
    cercle(0, 0, 80, "#4b4d50") +
    semer(40, 90, 7, (x, y) => cercle(x, y, 1.3, "#8d9092"), { vide: 82 }) +
    forme(tache(74, 0.05), "#7ea63c") +
    forme(tache(62, 0.1), "#93b94c") +
    semer(16, 62, 17, (x, y) =>
      forme(tache(entre(6, 9), 0.2, 7, x, y), parmi(["#a9cb63", "#bcd878", "#6f9632"])),
    ) +
    des(13, 58, ["#d9402b", "#e65a3c"], 8, 17) +
    des(12, 58, ["#fff", "#f4efe6"], 6, 14) +
    coriandre(-22, -18, 1) +
    coriandre(24, 26, 1) +
    quartierDeCitron(50, -40, 48, ["#6ea52f", "#dcecae"], 1.15),
  oyakodon: () =>
    bol("#23344c", "#16243a", "#fbf7ec") +
    grainsDeRiz(60, 74, ["#efe8d6", "#fff", "#e6dcc6"], 7, { vide: 50 }) +
    forme(tache(63, 0.07), "#f0b431") +
    forme(tache(52, 0.16, 9), "#f8cf5c") +
    semer(5, 44, 30, (x, y) => forme(tache(entre(11, 15), 0.22, 7, x, y), "#fff6da")) +
    poulet(-24, -16, "#cf9354", 1.05) +
    poulet(20, -24, "#c88848") +
    poulet(24, 20, "#cf9354", 1.05) +
    poulet(-16, 26, "#c88848") +
    semer(7, 48, 22, (x, y) =>
      poser(x, y, entre(0, 180), trait("M-10 0Q0 -7 10 0", "#fdf0c4", 3.4)),
    ) +
    ciboule(14, 46),
  "riz-saute-aux-oeufs": () =>
    assiette("#fdfbf5", "#e6e2d6", "#2266a4") +
    forme(tache(62, 0.06), "#ecdcb4") +
    grainsDeRiz(170, 59, ["#fffaf0", "#f7edd4", "#fff", "#e2cd9c"], 5.6) +
    semer(
      13,
      50,
      20,
      (x, y) =>
        forme(tache(entre(7, 11), 0.25, 7, x + 1, y + 2), "rgba(80,40,0,.18)") +
        forme(tache(entre(7, 11), 0.25, 7, x, y), parmi(["#f7c234", "#fbd45e"])),
    ) +
    ciboule(22, 54),
  "curry-vert": () =>
    bol("#8a5fa8", "#6a4487", "#a9b765") +
    forme(tache(68, 0.06), "#bccb7c") +
    trait("M-50 -10C-30 -44 24 -50 44 -14", "#e9efc6", 6, 'opacity=".8"') +
    trait("M-34 38C-6 54 34 42 46 18", "#e9efc6", 5, 'opacity=".8"') +
    gouttesDHuile(12, 68, "#7f9a35", [1.5, 4]) +
    poulet(-26, -18, "#ecd6ad", 1.1) +
    poulet(22, -26, "#e6cc9f") +
    poulet(28, 20, "#ecd6ad", 1.1) +
    poulet(-22, 30, "#e6cc9f") +
    rondelle(0, 2, 11, "#eef0d2", "#7a9a3e", cercle(0, 2, 4, "#c9d29a")) +
    rondelle(-50, 8, 10, "#eef0d2", "#7a9a3e", cercle(-50, 8, 3.6, "#c9d29a")) +
    rondelle(4, 46, 10, "#eef0d2", "#7a9a3e", cercle(4, 46, 3.6, "#c9d29a")) +
    poser(46, -6, 70, trait("M-12 0Q0 -9 12 0", "#c92a1e", 6)) +
    poser(-6, -46, 10, trait("M-12 0Q0 -9 12 0", "#c92a1e", 6)) +
    poser(-12, -4, -140, feuille("#2f7a3a", "#1c5426", 27)) +
    poser(-10, -2, -80, feuille("#3a8c45", "#1c5426", 24)) +
    poser(-8, 0, -190, feuille("#2f7a3a", "#1c5426", 20)),
  "nasi-goreng": () =>
    assiette("#3d6b4a", "#2c5238", "#e9c46a") +
    forme(tache(63, 0.06), "#8a4a1c") +
    forme(tache(57, 0.07), "#a65f27") +
    grainsDeRiz(150, 58, ["#c98444", "#b86f30", "#dba266", "#8f4f20"], 6) +
    des(7, 52, ["#e3b27c"], 9, 26) +
    oeuf(6, -4, 34, "#f59a14") +
    ciboule(12, 58, { vide: 40 }) +
    rondelle(-46, 30, 13, "#e3f0c8", "#4f9448", cercle(-46, 30, 5, "#cfe3a8")) +
    rondelle(-34, 44, 13, "#e3f0c8", "#4f9448", cercle(-34, 44, 5, "#cfe3a8")) +
    rondelle(-18, 54, 13, "#e3f0c8", "#4f9448", cercle(-18, 54, 5, "#cfe3a8")) +
    piment(42, 38, -40, 0.8),
  crepes: () =>
    assiette("#fdfaf4", "#e8e3da", "#2266a4") +
    poser(
      0,
      6,
      0,
      (
        [
          [-24, 14, -26, "#e3a34a"],
          [2, 4, 0, "#ecb35c"],
          [27, 14, 27, "#e3a34a"],
        ] as const
      )
        .map(
          ([x, y, t, k]) =>
            poser(x + 2, y + 5, t, forme("M0 40L-32 -20Q0 -46 32 -20Z", "rgba(60,30,0,.22)")) +
            poser(
              x,
              y,
              t,
              forme("M0 40L-32 -20Q0 -46 32 -20Z", k) +
                forme("M0 40L-32 -20Q-16 -33 0 -34Z", "#f3c578", 'opacity=".75"') +
                trait("M-32 -20Q0 -46 32 -20", "#b9762a", 2.6) +
                trait("M-27 -15Q0 -37 27 -15", "#cf8d3c", 1.6) +
                semer(8, 20, 7, (a, b) =>
                  cercle(a, b - 8, entre(1.5, 3.2), "#c07a2c", 'opacity=".7"'),
                ),
            ),
        )
        .join("") +
        pave(-8, 2, 16, 13, 2.5, "#b98a1c", 'opacity=".4" transform="rotate(14)"') +
        pave(-9, -2, 16, 13, 2.5, "#ffe58a", 'transform="rotate(14)"') +
        semer(34, 60, 7, (x, y) => cercle(x, y, 1.2, "#fff")),
      1.32,
    ),
  "gratin-dauphinois": () =>
    ovale(4, 8, 96, 74, OMBRE) +
    pave(-104, -14, 22, 28, 10, "#b2472e") +
    pave(82, -14, 22, 28, 10, "#b2472e") +
    ovale(0, 0, 95, 73, "#c9573a") +
    ovale(0, 0, 87, 65, "#8f3420") +
    ovale(0, 2, 84, 62, "#f4dfa6") +
    [-44, -22, 0, 22, 44]
      .map((y) => {
        const L = Math.sqrt(1 - (y / 62) ** 2) * 70;
        let s = "";
        for (let x = -L; x <= L; x += 17)
          s +=
            cercle(x + 1.5, y + 2, 15, "rgba(110,60,0,.22)") +
            cercle(x, y, 15, parmi(["#f3cf7c", "#eec063", "#f7dc98"])) +
            cercle(
              x + entre(-3, 3),
              y + entre(-3, 3),
              entre(5, 9),
              parmi(["#d9923a", "#e2a449", "#c97b29"]),
              'opacity=".6"',
            );
        return s;
      })
      .join("") +
    semer(26, 56, 9, (x, y) => cercle(x * 1.2, y * 0.85, 1.1, "#5a3414")),
  "soupe-a-l-oignon": () =>
    poser(0, 0, 0, pave(-108, -13, 30, 26, 11, "#e7dcc8") + pave(78, -13, 30, 26, 11, "#e7dcc8")) +
    bol("#f4ecdd", "#c9b592", "#7b4316") +
    semer(
      16,
      74,
      14,
      (x, y) =>
        poser(x, y, entre(0, 180), trait("M-9 0Q0 -7 9 0", parmi(["#b87732", "#c98a45"]), 3)),
      { vide: 50 },
    ) +
    (
      [
        [-24, -14, -20],
        [25, -8, 14],
        [-2, 30, 4],
      ] as const
    )
      .map(
        ([x, y, t]) =>
          poser(x + 2, y + 5, t, ovale(0, 0, 31, 22, "rgba(30,10,0,.35)")) +
          poser(x, y, t, ovale(0, 0, 31, 22, "#b8732c") + ovale(0, -1, 27, 18.5, "#e8b765")),
      )
      .join("") +
    forme(tache(47, 0.2, 13, 0, 2), "#f4c552") +
    forme(tache(38, 0.2, 11, -2, -1), "#fbdc82") +
    semer(13, 36, 14, (x, y) =>
      cercle(x, y, entre(3, 6.5), parmi(["#d2862c", "#c4721f"]), 'opacity=".7"'),
    ),
  "pates-puttanesca": () =>
    assiette("#fbf7ee", "#e8dfce", "#994920") +
    forme(tache(60, 0.07), "#d9a441") +
    spaghettis(30) +
    forme(tache(30, 0.2, 9, 2, -2), "#c4381c", 'opacity=".92"') +
    forme(tache(20, 0.2, 9, 0, -4), "#dc5230") +
    semer(
      8,
      46,
      22,
      (x, y) =>
        cercle(x + 1, y + 2, 6.5, "rgba(0,0,0,.25)") +
        cercle(x, y, 6.5, "#2b2330") +
        cercle(x, y, 2.4, "#6d5a4a") +
        ovale(x - 2.5, y - 3, 1.6, 1, "#fff", -30, 'opacity=".6"'),
    ) +
    semer(
      9,
      46,
      16,
      (x, y) => cercle(x, y, 3, "#7f8b3a") + cercle(x - 0.8, y - 0.8, 1, "#b9c26d"),
    ) +
    herbesHachees(26, 52),
  ratatouille: () =>
    bol("#d9b23d", "#a98420", "#b9441f") +
    forme(tache(68, 0.06), "#cc5628") +
    des(12, 66, ["#5a3560", "#6b4272"], 15, 20) +
    des(12, 64, ["#7fa84a", "#9cc062"], 14, 20) +
    des(10, 64, ["#d32f22", "#e2472f"], 13, 20) +
    des(9, 62, ["#f0b429", "#f6c84e"], 13, 20) +
    poser(-2, 4, -30, feuille("#3a8c45", "#1c5426", 26)) +
    poser(-4, 4, -110, feuille("#2f7a3a", "#1c5426", 24)) +
    poser(-4, 6, 170, feuille("#3a8c45", "#1c5426", 20)),
  "tortilla-de-patatas": () =>
    assiette("#eef2f3", "#d3dcdf", "#2266a4") +
    forme("M4 6L66.5 -2A66 66 0 1 1 32 -53Z", "rgba(60,30,0,.25)", 'transform="translate(2 6)"') +
    forme("M0 0L64 -8A64 64 0 1 1 29 -57Z", "#d08a22") +
    forme("M-2 0L57 -7A58 58 0 1 1 26 -52Z", "#efb83d") +
    semer(17, 46, 19, (x, y) =>
      x > 4 && y < 0
        ? ""
        : forme(tache(entre(8, 11), 0.2, 7, x, y), parmi(["#f7d06a", "#f3c556", "#e4a42e"])) +
          cercle(x + 2, y + 1, entre(3, 5), "#c67a1c", 'opacity=".55"'),
    ) +
    trait("M0 0L64 -8M0 0L29 -57", "#fbe7a4", 4) +
    poser(
      14,
      -10,
      0,
      forme("M0 0L58 -12Q50 -40 26 -52Z", "rgba(60,30,0,.25)", 'transform="translate(2 5)"') +
        forme("M0 0L58 -12Q50 -40 26 -52Z", "#efb83d") +
        forme("M12 -7L50 -15Q44 -34 26 -43Z", "#f7d06a") +
        trait("M58 -12Q50 -40 26 -52", "#c67a1c", 4),
    ),
  houmous: () =>
    bol("#6b7434", "#4d5422", "#e2c79a") +
    forme(tache(70, 0.04), "#ecd5ab") +
    trait(
      "M-52 12C-56 -34 -8 -60 34 -40C66 -20 56 34 14 42C-20 46 -36 12 -14 -8C4 -22 26 -6 16 10",
      "#cfae78",
      10,
    ) +
    trait(
      "M-50 9C-54 -36 -8 -62 34 -43C64 -22 54 30 14 38C-18 42 -34 10 -13 -11C4 -24 24 -9 15 7",
      "#f8e8c8",
      5,
    ) +
    forme(
      "M-36 8C-34 -24 -4 -42 26 -28C40 -20 40 -8 30 -16C6 -34 -18 -20 -22 6C-24 18 -36 20 -36 8Z",
      "#a7a02a",
      'opacity=".8"',
    ) +
    forme("M-31 4C-28 -20 -6 -32 14 -28C-6 -26 -20 -14 -25 6Z", "#d5cd5a", 'opacity=".9"') +
    semer(46, 60, 5, (x, y) => cercle(x, y, entre(0.7, 1.7), parmi(["#a4541f", "#8b4318"]))) +
    poisChiche(4, 6) +
    poisChiche(20, 14, "#eac379") +
    poisChiche(4, 23, "#eac379") +
    herbesHachees(12, 30, { x: 10, y: 12 }),
  mujaddara: () =>
    assiette("#fbf8f0", "#e6dfcf", "#626a00") +
    forme(tache(62, 0.06), "#a5834f") +
    grainsDeRiz(75, 59, ["#f0dfb8", "#e6d09f", "#fff3d4"], 7) +
    semer(
      70,
      58,
      7.5,
      (x, y) =>
        ovale(x, y, 4, 3.4, parmi(["#6d5230", "#5c4426", "#7d6238"]), entre(0, 180)) +
        cercle(x - 1, y - 1, 0.9, "#b0905c"),
    ) +
    semer(34, 36, 6, (x, y) =>
      poser(
        x,
        y,
        entre(0, 360),
        trait("M-13 2C-8 -9 7 -10 13 1", "rgba(40,15,0,.35)", 4.4, 'transform="translate(1 2.5)"') +
          trait(
            "M-13 2C-8 -9 7 -10 13 1",
            parmi(["#8a4413", "#a85c1c", "#6e330d", "#bf7326"]),
            3.6,
          ),
      ),
    ),
  taboule: () =>
    assiette("#f7efe4", "#e2d5c0", "#9b4251") +
    forme(tache(62, 0.07), "#2f7a33") +
    semer(120, 60, 6, (x, y) =>
      poser(
        x,
        y,
        entre(0, 360),
        forme(
          "M-6 0C-4 -5 0 -5 1 -2C4 -5 7 -2 5 1C5 5 0 5 -1 2C-3 4 -6 3 -6 0Z",
          parmi(["#3f9440", "#57aa4a", "#2a6e2f", "#6dbb55"]),
        ),
      ),
    ) +
    semer(46, 57, 7, (x, y) => cercle(x, y, 1.7, parmi(["#f3dfae", "#e5c987"]))) +
    des(20, 54, ["#dc3b28", "#e85a40"], 8, 15) +
    des(10, 52, ["#fff"], 5, 16) +
    quartierDeCitron(48, -36, 50, undefined, 1.1),
};

/** Chaque dessin, prêt à mettre dans une balise <svg> de -100 à 100. */
export const PLATS = Object.entries(DESSINS).map(([slug, dessiner]) => {
  graine(slug);
  return { slug, svg: dessiner() };
});
