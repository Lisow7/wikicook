import {
  OMBRE,
  assiette,
  basilic,
  baton,
  bol,
  cercle,
  contour,
  des,
  entre,
  feuille,
  forme,
  gouttesDHuile,
  grainsDeRiz,
  herbesHachees,
  ovale,
  parmi,
  pave,
  platAFour,
  poser,
  poulet,
  rondelle,
  semer,
  spaghettis,
  tache,
  trait,
  type Dessins,
} from "../pieces.mts";

export const DESSINS: Dessins = {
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
  "lasagnes-bolognaise": () =>
    platAFour("#5f86a0", "#40647c", "#9c2f14") +
    forme(contour(76, 54), "#f1c766") +
    forme(contour(69, 47), "#f8dc92") +
    semer(26, 52, 13, (x, y) =>
      forme(
        tache(entre(6, 12), 0.25, 8, x * 1.28, y * 0.82),
        parmi(["#d88a30", "#c8742a", "#e6a548"]),
        'opacity=".75"',
      ),
    ) +
    semer(9, 52, 26, (x, y) =>
      forme(tache(entre(4, 7), 0.3, 7, x * 1.28, y * 0.82), "#b83c18", 'opacity=".85"'),
    ) +
    trait("M-26 -50V50M26 -50V50M-73 0H73", "rgba(110,45,0,.5)", 2.4) +
    trait("M-24.5 -50V50M27.5 -50V50M-73 1.6H73", "#fbe9b4", 1) +
    semer(40, 54, 7, (x, y) =>
      poser(x * 1.28, y * 0.82, entre(0, 180), pave(-3, -1, 6, 2, 1, "#fff3cd")),
    ),
  moussaka: () =>
    platAFour("#f6f1e6", "#d9cfbd", "#6e2a16") +
    `<rect x="-90" y="-66" width="180" height="132" rx="15" fill="none" stroke="#2f5aa0" stroke-width="2.6"/>` +
    // La part déjà servie laisse voir la viande et les aubergines.
    semer(
      26,
      24,
      7,
      (x, y) => cercle(x, y, entre(3, 5), parmi(["#7d3a1e", "#93481f", "#5f2814"])),
      {
        x: 52,
        y: 30,
      },
    ) +
    rondelle(38, 40, 13, "#c7a56a", "#472a52", cercle(38, 40, 5, "#b18a4c")) +
    rondelle(64, 38, 13, "#c7a56a", "#472a52", cercle(64, 38, 5, "#b18a4c")) +
    forme(
      "M-68 -55H68Q78 -55 78 -45V4H30Q25 4 25 9V55H-68Q-78 55 -78 45V-45Q-78 -55 -68 -55Z",
      "#a8622a",
      'transform="translate(1.5 4)"',
    ) +
    forme(
      "M-68 -55H68Q78 -55 78 -45V4H30Q25 4 25 9V55H-68Q-78 55 -78 45V-45Q-78 -55 -68 -55Z",
      "#f3cd72",
    ) +
    semer(38, 52, 11, (x, y) => {
      const [u, v] = [x * 1.3, y * 0.86];
      if (u > 12 && v > -9) return "";
      return forme(
        tache(entre(6, 13), 0.2, 9, u, v),
        parmi(["#e2a040", "#cf8429", "#f9e0a0", "#b96c1f"]),
        'opacity=".6"',
      );
    }) +
    trait("M-27 -54V54M25 -54V3M-77 3H25", "rgba(110,55,0,.45)", 2.2) +
    trait("M-25.6 -54V54M26.4 -54V3M-77 4.5H25", "#fdeec0", 1),
  "pizza-margherita": () =>
    cercle(4, 8, 95, OMBRE) +
    cercle(0, 0, 94, "#a9713c") +
    cercle(0, 0, 90, "#c08a50") +
    trait("M-84 -28H84M-89 6H89M-80 40H80", "#a9713c", 1.6, 'opacity=".6"') +
    forme(tache(84, 0.025, 16, 2, 4), "rgba(50,20,0,.3)") +
    forme(tache(83, 0.025, 16), "#dca055") +
    forme(tache(80, 0.02, 16, -1, -1), "#edbd76") +
    semer(
      16,
      78,
      14,
      (x, y) => forme(tache(entre(3, 6), 0.25, 7, x, y), "#8a4a1e", 'opacity=".7"'),
      {
        vide: 71,
      },
    ) +
    forme(tache(67, 0.04, 14), "#c2331a") +
    forme(tache(61, 0.07, 14), "#d94a25") +
    (
      [
        [-28, -30, 16],
        [18, -38, 14],
        [42, -4, 15],
        [6, 2, 17],
        [-42, 12, 14],
        [-14, 40, 15],
        [28, 34, 15],
      ] as const
    )
      .map(
        ([x, y, r]) =>
          forme(tache(r * 1.12, 0.14, 9, x, y), "#f0b98a", 'opacity=".8"') +
          forme(tache(r, 0.14, 9, x, y), "#fffaf0") +
          semer(2, r * 0.6, 8, (u, v) => cercle(u, v, entre(2, 3.4), "#e9bf7c", 'opacity=".8"'), {
            x,
            y,
          }),
      )
      .join("") +
    gouttesDHuile(14, 60, "#e8b13a", [1.4, 3]) +
    basilic(-8, -18, 20, 1.05) +
    basilic(26, 14, 140, 1) +
    basilic(-32, 30, 260, 0.95),
  "spaghetti-carbonara": () =>
    assiette("#54707d", "#3f5865", "#e9c46a") +
    forme(tache(60, 0.07), "#d9a94c") +
    spaghettis(34, ["#fbe3a0", "#f7d582", "#fdedbb"], "#c99a42") +
    semer(16, 48, 17, (x, y) =>
      poser(
        x,
        y,
        entre(0, 180),
        pave(-7, -2.5, 15, 9, 2.5, "rgba(60,25,0,.3)") +
          pave(-8, -5, 15, 9, 2.5, parmi(["#b5512f", "#a34425"])) +
          pave(-8, -2.4, 15, 2.8, 1, "#f5cfa4"),
      ),
    ) +
    semer(34, 50, 7, (x, y) => poser(x, y, entre(0, 180), pave(-3.5, -1.1, 7, 2.2, 1, "#fffaea"))) +
    semer(60, 60, 5, (x, y) => cercle(x, y, entre(0.8, 1.6), "#33241a")),
  tiramisu: () =>
    pave(-84, -74, 176, 164, 20, OMBRE) +
    pave(-88, -82, 176, 164, 20, "#eef2f3") +
    pave(-79, -73, 158, 146, 13, "#c9d3d6") +
    pave(-76, -70, 152, 140, 11, "#b98350") +
    // La part déjà servie : biscuits au café et crème.
    [0, 1, 2].map((i) => pave(14, 18 + i * 17, 60, 14, 6, i % 2 ? "#a86d3c" : "#8d562c")).join("") +
    [0, 1, 2].map((i) => trait(`M20 ${22 + i * 17}H66`, "#c99564", 1.8)).join("") +
    forme(
      "M-66 -70H66Q76 -70 76 -60V10H18Q8 10 8 20V70H-66Q-76 70 -76 60V-60Q-76 -70 -66 -70Z",
      "#c9ab7c",
      'transform="translate(1.5 5)"',
    ) +
    forme(
      "M-66 -70H66Q76 -70 76 -60V10H18Q8 10 8 20V70H-66Q-76 70 -76 60V-60Q-76 -70 -66 -70Z",
      "#fbf0d6",
    ) +
    forme(
      "M-63 -66H63Q72 -66 72 -57V5H14Q3 5 3 16V66H-63Q-72 66 -72 57V-57Q-72 -66 -63 -66Z",
      "#6a3b20",
    ) +
    semer(240, 92, 6, (x, y) =>
      Math.abs(x) > 70 || Math.abs(y) > 64 || (x > 0 && y > 2)
        ? ""
        : cercle(x, y, entre(1, 3), parmi(["#7f4b2b", "#57301a", "#935c38", "#4a2614"])),
    ) +
    semer(9, 80, 34, (x, y) =>
      Math.abs(x) > 60 || Math.abs(y) > 54 || (x > -10 && y > -8)
        ? ""
        : forme(tache(entre(5, 9), 0.3, 8, x, y), "#d8bb92", 'opacity=".45"'),
    ),
  gaspacho: () =>
    bol("#e9eef0", "#bccad0", "#c93a1c") +
    forme(tache(73, 0.03), "#e0532c") +
    forme(tache(56, 0.07), "#e96a3e", 'opacity=".7"') +
    trait("M-46 4C-44 -36 8 -56 40 -28C60 -6 44 34 10 42", "#f0c040", 3.4, 'opacity=".9"') +
    gouttesDHuile(18, 64, "#f3c94c", [1.8, 4.5]) +
    semer(
      13,
      30,
      11,
      (x, y) =>
        poser(
          x,
          y,
          entre(0, 90),
          pave(-4, -3, 10, 10, 2, "rgba(60,10,0,.3)") +
            pave(-5, -5, 10, 10, 2, "#3f7f35") +
            pave(-5, -3, 10, 8, 2, "#d3e7a8"),
        ),
      { x: -14, y: -4 },
    ) +
    semer(
      10,
      34,
      12,
      (x, y) =>
        poser(
          x,
          y,
          entre(0, 90),
          pave(-3, -2, 8, 8, 1.5, "rgba(60,10,0,.3)") +
            pave(-4, -4, 8, 8, 1.5, "#4f9a3c") +
            pave(-3, -3, 4, 1.5, 0.7, "#a9d98a"),
        ),
      { x: 6, y: 6 },
    ) +
    semer(
      8,
      32,
      16,
      (x, y) =>
        poser(
          x,
          y,
          entre(0, 90),
          pave(-5, -4, 13, 13, 2.5, "rgba(60,10,0,.3)") +
            pave(-6.5, -6.5, 13, 13, 2.5, "#b9762f") +
            pave(-5, -5, 10, 10, 2, "#edc67f"),
        ),
      { x: 8, y: -6 },
    ),
  "paella-valenciana": () =>
    poser(
      0,
      0,
      0,
      trait("M-90 -16C-112 -16 -112 16 -90 16M90 -16C112 -16 112 16 90 16", "#7b8087", 8),
    ) +
    cercle(4, 8, 93, OMBRE) +
    cercle(0, 0, 92, "#4a4e54") +
    cercle(0, 0, 86, "#2b2e33") +
    cercle(1, 2, 82, "#9c5a12") +
    forme(tache(79, 0.02), "#e09a1f") +
    grainsDeRiz(260, 78, ["#f6c445", "#f0b02c", "#fbd976", "#d98f1c"], 5.3) +
    trait("M-60 -58A83 83 0 0 1 14 -82", "#fff", 3, 'opacity=".3"') +
    (
      [
        [-34, -30, "#b8662a", 1.7],
        [30, -40, "#9c5422", 1.5],
        [48, 14, "#b8662a", 1.65],
        [-46, 26, "#9c5422", 1.5],
        [4, 48, "#b8662a", 1.7],
        [0, -4, "#9c5422", 1.5],
      ] as const
    )
      .map(([x, y, viande, taille]) => poulet(x, y, viande, taille))
      .join("") +
    semer(15, 68, 20, (x, y) =>
      baton(x, y, entre(0, 180), ["#4c8f3a", "#a9d07c"], entre(17, 24), 7),
    ) +
    semer(13, 66, 20, (x, y) =>
      poser(
        x,
        y,
        entre(0, 180),
        ovale(1, 2.5, 9, 6, "rgba(40,15,0,.3)") +
          ovale(0, 0, 9, 6, "#f7ecd0") +
          ovale(-2, -2, 4, 1.5, "#fff", 0, 'opacity=".8"'),
      ),
    ) +
    gouttesDHuile(12, 70, "#c0391f", [1.5, 3]) +
    poser(
      16,
      14,
      -34,
      trait("M-30 0C-10 -3 10 -3 32 0", "#5b4a2a", 2.4) +
        Array.from({ length: 13 }, (_, i) => {
          const x = -26 + i * 4.5;
          return trait(
            `M${x} -1.5L${x + 5} -10M${x} -1L${x + 5} 8`,
            i % 2 ? "#4f7a4a" : "#3c6238",
            2.4,
          );
        }).join(""),
    ),
  "risotto-a-la-milanaise": () =>
    assiette("#54707d", "#3f5865", "#e9c46a") +
    forme(tache(64, 0.05, 13, 2, 4), "rgba(20,15,0,.25)") +
    forme(tache(64, 0.05, 13), "#eeb02a") +
    forme(tache(56, 0.06, 13), "#f5c343") +
    semer(170, 60, 6, (x, y) =>
      ovale(x, y, 4.2, 2.3, parmi(["#fbd874", "#f8cc55", "#eeb02a", "#fde59b"]), entre(0, 180)),
    ) +
    trait("M-40 -10C-34 -40 10 -50 34 -28", "#fdeab0", 5, 'opacity=".55"') +
    // Le safran, en filaments rouges.
    semer(13, 46, 14, (x, y) =>
      poser(x, y, entre(0, 360), trait("M-6 0Q-1 -4 6 -1M2 -2L6 2", "#b52d12", 1.3)),
    ) +
    semer(
      26,
      36,
      7,
      (x, y) =>
        poser(
          x,
          y,
          entre(0, 180),
          pave(-5, -0.5, 11, 3, 1.3, "rgba(60,30,0,.25)") +
            pave(-5.5, -1.8, 11, 3, 1.3, parmi(["#fffaea", "#fdf0cd"])),
        ),
      { x: 3, y: 2 },
    ),
};
