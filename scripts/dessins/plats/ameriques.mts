import {
  OMBRE,
  assiette,
  baton,
  bol,
  cercle,
  ciboule,
  coriandre,
  des,
  entre,
  forme,
  grainsDeRiz,
  haricot,
  laitue,
  lardons,
  oignons,
  ovale,
  parmi,
  pave,
  pilon,
  poser,
  poulet,
  quartierDeCitron,
  rondelle,
  semer,
  tache,
  trait,
  type Dessins,
} from "../pieces.mts";

export const DESSINS: Dessins = {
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
  ceviche: () =>
    bol("#2f6f78", "#1f525a", "#d9e0c4") +
    forme(tache(68, 0.05), "#e6ebd2") +
    des(24, 58, ["#ffffff", "#fbeee6", "#f6e1d6"], 17, 19) +
    oignons(24, 60, ["#a8336b", "#c75a8b", "#8b2355", "#dc8db0"]) +
    [
      [-46, 34],
      [-30, 50],
    ]
      .map(([x, y]) =>
        rondelle(
          x!,
          y!,
          14,
          "#ef8a35",
          "#a8481c",
          trait(`M${x! - 6} ${y! - 4}q6 -5 11 0`, "#f8b26a", 2),
        ),
      )
      .join("") +
    [
      [40, 42],
      [54, 22],
    ]
      .map(
        ([x, y]) =>
          rondelle(x!, y!, 13, "#f7d355", "#e0a922", cercle(x!, y!, 4.6, "#f3e6b8")) +
          Array.from({ length: 11 }, (_, i) => {
            const a = (i / 11) * 2 * Math.PI;
            return cercle(x! + 8.6 * Math.cos(a), y! + 8.6 * Math.sin(a), 2.1, "#fbe58a");
          }).join(""),
      )
      .join("") +
    semer(9, 46, 20, (x, y) => poser(x, y, entre(0, 180), pave(-4, -1.5, 8, 3, 1.5, "#cf2a1c"))) +
    coriandre(-6, -6, 1.1) +
    coriandre(26, -20, 0.9) +
    coriandre(-34, -12, 0.9) +
    quartierDeCitron(34, -50, 30, ["#6ea52f", "#dcecae"], 1.1),
  "cookies-pepites-chocolat": () =>
    assiette("#f4f0ea", "#ddd5ca", "#8f4478") +
    (
      [
        [-30, -34, 27],
        [30, -36, 26],
        [-44, 18, 26],
        [44, 14, 27],
        [2, 46, 27],
        [0, 2, 29],
      ] as const
    )
      .map(
        ([x, y, r]) =>
          forme(tache(r, 0.05, 12, x + 2.5, y + 5), "rgba(40,15,0,.28)") +
          forme(tache(r, 0.05, 12, x, y), "#b9752f") +
          forme(tache(r * 0.86, 0.06, 12, x - 0.5, y - 1), "#dca157") +
          forme(tache(r * 0.55, 0.12, 10, x - 1, y - 2), "#ebbd7a") +
          semer(
            7,
            r * 0.72,
            8.5,
            (u, v) =>
              poser(
                u,
                v,
                entre(0, 90),
                pave(-3.8, -3.2, 8, 7, 2, "#7a4a22") +
                  pave(-4, -4, 8, 7, 2, parmi(["#3b1d10", "#4a2716"])) +
                  pave(-2.6, -3, 3.4, 1.4, 0.7, "#fff", 'opacity=".35"'),
              ),
            { x, y },
          ),
      )
      .join(""),
  pancakes: () =>
    assiette("#fbf7ef", "#e5dccb", "#8f4478") +
    (
      [
        [7, 9, 60, "#c98434"],
        [-5, 4, 59, "#d8943f"],
        [3, -4, 58, "#e0a04a"],
      ] as const
    )
      .map(
        ([x, y, r, dessus]) =>
          forme(tache(r, 0.025, 14, x + 2, y + 5), "rgba(60,25,0,.3)") +
          forme(tache(r, 0.025, 14, x, y), "#f6dda4") +
          forme(tache(r * 0.93, 0.03, 14, x, y - 1), dessus),
      )
      .join("") +
    semer(16, 46, 13, (x, y) => cercle(x, y, entre(1.5, 4), "#c57f30", 'opacity=".55"'), {
      x: 3,
      y: -4,
    }) +
    forme(
      "M-34 -18C-26 -44 30 -46 40 -18C46 0 52 14 46 30C42 40 35 36 34 22C33 12 24 14 22 26C20 44 10 50 6 36C3 24 -8 20 -14 26C-22 38 -34 34 -32 18C-31 6 -39 -2 -34 -18Z",
      "#8f3f0e",
      'opacity=".82"',
    ) +
    trait("M-24 -20C-14 -36 16 -38 28 -22", "#f0b56a", 3, 'opacity=".75"') +
    poser(
      2,
      -8,
      16,
      pave(-13, -8, 30, 24, 4, "rgba(60,25,0,.35)") +
        pave(-15, -13, 30, 24, 4, "#f7d977") +
        pave(-12, -11, 23, 17, 3, "#fff0b4"),
    ),
  brownies: () =>
    assiette("#dfe9ea", "#bfd0d3", "#8f4478") +
    (
      [
        [-28, -30, -8],
        [30, -26, 10],
        [-32, 30, 6],
        [27, 33, -12],
      ] as const
    )
      .map(([x, y, angle]) =>
        poser(
          x,
          y,
          angle,
          pave(-25, -21, 54, 54, 5, "rgba(20,5,0,.3)") +
            pave(-27, -27, 54, 57, 5, "#33170c") +
            pave(-27, -27, 54, 52, 5, "#5f3019") +
            forme(tache(21, 0.12, 10, -1, -2), "#74401f") +
            // La croûte fine et craquelée.
            trait(
              "M-24 -10L-13 -14L-6 -6L6 -11L15 -3L25 -8M-13 -14L-16 -25M6 -11L9 -25M-6 -6L-9 8L-20 13M-9 8L4 15L2 24M15 -3L13 10L24 14",
              "#a06a3e",
              1.5,
            ) +
            semer(4, 19, 14, (u, v) =>
              poser(
                u,
                v,
                entre(0, 360),
                forme(
                  "M-7 0C-7 -6 -1 -6 0 -3C2 -7 8 -5 7 1C7 6 1 6 0 3C-2 6 -7 5 -7 0Z",
                  "rgba(20,5,0,.4)",
                  'transform="translate(1 2)"',
                ) +
                  forme(
                    "M-7 0C-7 -6 -1 -6 0 -3C2 -7 8 -5 7 1C7 6 1 6 0 3C-2 6 -7 5 -7 0Z",
                    "#d9a566",
                  ) +
                  trait("M-4 0Q0 -1 4 0.5", "#a8733a", 1.2),
              ),
            ),
        ),
      )
      .join(""),
  hamburger: () =>
    assiette("#f6efe4", "#ddcfba", "#8f4478") +
    laitue(6, 8, 60) +
    cercle(7, 11, 50, "rgba(40,15,0,.35)") +
    cercle(5, 7, 50, "#5c2f18") +
    semer(26, 46, 9, (x, y) => cercle(x + 5, y + 7, entre(1.5, 3), "#7b4425"), { vide: 34 }) +
    poser(
      6,
      8,
      14,
      pave(-39, -36, 80, 80, 5, "rgba(60,25,0,.35)") +
        pave(-41, -41, 80, 80, 5, "#f5a92a") +
        trait("M-36 -36H26", "#fbd07a", 2.4),
    ) +
    [
      [34, 24],
      [6, 44],
    ]
      .map(([x, y]) =>
        rondelle(
          x!,
          y!,
          19,
          "#e8503a",
          "#c42f20",
          [0, 1, 2, 3, 4]
            .map((i) => {
              const a = (i / 5) * 2 * Math.PI;
              return ovale(
                x! + 9 * Math.cos(a),
                y! + 9 * Math.sin(a),
                4.2,
                2.8,
                "#f7a07f",
                (a * 180) / Math.PI,
              );
            })
            .join(""),
        ),
      )
      .join("") +
    [
      [46, -2, 11],
      [-14, 50, 10],
    ]
      .map(
        ([x, y, r]) =>
          `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fdf6ea" stroke-width="4"/><circle cx="${x}" cy="${y}" r="${r! + 1.8}" fill="none" stroke="#c9a6c4" stroke-width="1"/>`,
      )
      .join("") +
    // Le pain du dessus, un peu décalé pour montrer la garniture.
    cercle(-7, -4, 48, "rgba(40,15,0,.35)") +
    cercle(-11, -11, 48, "#b86a24") +
    cercle(-12, -12.5, 45.5, "#d98f3c") +
    cercle(-16, -18, 34, "#e8a957") +
    ovale(-26, -30, 14, 7, "#f8d49a", -40, 'opacity=".8"') +
    [
      [-66, 46],
      [-52, 58],
      [-72, 30],
    ]
      .map(([x, y]) => rondelle(x!, y!, 9, "#b5c45a", "#5f7a2a", cercle(x!, y!, 3.6, "#d5dd92")))
      .join(""),
  "tacos-al-pastor": () =>
    assiette("#f7efe0", "#e0d0b0", "#8f4478") +
    (
      [
        [-32, -28],
        [36, -20],
        [-4, 36],
      ] as const
    )
      .map(
        ([x, y]) =>
          forme(tache(36, 0.03, 14, x + 2, y + 4), "rgba(40,15,0,.28)") +
          forme(tache(36, 0.03, 14, x, y), "#e0ad4c") +
          forme(tache(33, 0.03, 14, x, y), "#f4cf7a") +
          semer(9, 31, 9, (u, v) => cercle(u, v, entre(1.4, 3), "#b97a2c", 'opacity=".6"'), {
            x,
            y,
            vide: 22,
          }) +
          semer(13, 20, 8, (u, v) => poulet(u, v, parmi(["#b8431f", "#a53618", "#c9572a"]), 0.62), {
            x,
            y,
          }) +
          semer(
            5,
            19,
            13,
            (u, v) =>
              poser(
                u,
                v,
                entre(0, 90),
                pave(-4, -3, 9.5, 8, 2, "rgba(40,15,0,.3)") +
                  pave(-5, -5, 9.5, 8, 2, "#f9d84a") +
                  pave(-3.5, -4, 5, 1.6, 0.8, "#fff6b8"),
              ),
            { x, y },
          ) +
          semer(
            11,
            21,
            6,
            (u, v) => poser(u, v, entre(0, 90), pave(-1.8, -1.8, 3.8, 3.8, 0.8, "#fffdf6")),
            { x, y },
          ) +
          coriandre(x + entre(-9, 9), y + entre(-9, 9), 0.62) +
          coriandre(x + entre(-12, 12), y + entre(-12, 12), 0.5),
      )
      .join("") +
    quartierDeCitron(52, 42, -36, ["#6ea52f", "#dcecae"], 1.05) +
    quartierDeCitron(-60, 30, 60, ["#6ea52f", "#dcecae"], 0.9),
  "empanadas-argentines": () => {
    const chausson = "M-34 10C-36 -22 36 -22 34 10C26 18 -26 18 -34 10Z";
    const empanada = (x: number, y: number, angle: number) =>
      poser(
        x,
        y,
        angle,
        forme(chausson, "rgba(40,15,0,.32)", 'transform="translate(2 5)"') +
          // Le bord torsadé à la main.
          Array.from({ length: 11 }, (_, i) => {
            const u = -31 + i * 6.2;
            const v = 11 + 4.5 * (1 - (u / 33) ** 2);
            return (
              ovale(u, v, 4.6, 3.6, "#b9712a", -35) +
              ovale(u - 0.6, v - 0.8, 3.6, 2.5, "#e9b768", -35)
            );
          }).join("") +
          forme(chausson, "#c5802f", 'transform="translate(0 -1.5) scale(.95)"') +
          forme(chausson, "#e3a64c", 'transform="translate(-.6 -2.6) scale(.88)"') +
          forme(tache(11, 0.2, 9, -8, -6, 0.6), "#f0c377", 'opacity=".9"') +
          semer(5, 20, 11, (u, v) =>
            forme(tache(entre(2, 4), 0.3, 7, u, v * 0.4 - 2), "#b8692a", 'opacity=".6"'),
          ) +
          trait("M-24 -7C-15 -15 2 -16 12 -13", "#fbe3b0", 2.4, 'opacity=".85"'),
        1.14,
      );
    return (
      assiette("#e6ecea", "#c6d3cf", "#8f4478") +
      empanada(-28, -44, -8) +
      empanada(38, -20, 12) +
      empanada(-36, 8, -4) +
      // Une empanada coupée : bœuf, olive verte et œuf dur.
      poser(
        20,
        38,
        -10,
        ovale(2, 5, 36, 20, "rgba(40,15,0,.32)") +
          ovale(0, 0, 36, 20, "#c5802f") +
          ovale(0, 0, 33, 17, "#f0cd8a") +
          ovale(0, 0.5, 30, 14.5, "#5f2f18") +
          semer(34, 27, 5, (u, v) =>
            Math.abs(v) > 25
              ? ""
              : cercle(u, v * 0.46, entre(2, 3.6), parmi(["#8a4a26", "#a3582c", "#74381b"])),
          ) +
          ovale(-13, -2, 7, 5.6, "#fffdf6", 12) +
          cercle(-13, -2, 3.2, "#f2b632") +
          ovale(11, 3, 6.4, 5, "#fffdf6", -20) +
          cercle(11, 3, 2.8, "#f2b632") +
          [
            [1, -6],
            [21, -3],
            [-2, 7],
          ]
            .map(([u, v]) => cercle(u!, v!, 3.8, "#8d9a3a") + cercle(u!, v!, 1.5, "#4d5a1c"))
            .join(""),
      )
    );
  },
  feijoada: () =>
    assiette("#f7efe0", "#e0d0b0", "#8f4478") +
    // Le riz, le chou, la farofa et l'orange entourent les haricots.
    forme(tache(33, 0.08, 12, 30, -32), "#e8dfca") +
    forme(tache(31, 0.08, 12, 29, -34), "#fffdf5") +
    grainsDeRiz(60, 29, ["#efe8d8", "#e4dac4", "#fff"], 5.5, { x: 29, y: -34 }) +
    forme(tache(26, 0.1, 12, 40, 24), "#d59a45") +
    semer(
      80,
      25,
      3.6,
      (x, y) => cercle(x, y, entre(1.2, 2.4), parmi(["#f0c878", "#e3b25c", "#f8dc9c"])),
      { x: 40, y: 24 },
    ) +
    semer(
      34,
      27,
      6,
      (x, y) =>
        poser(
          x,
          y,
          entre(0, 360),
          trait("M-11 1C-5 -6 4 5 11 -2", "#1f4f25", 5.4) +
            trait("M-11 0C-5 -7 4 4 11 -3", parmi(["#3a8c45", "#2f7a3a", "#4fa050"]), 4),
        ),
      { x: 2, y: 48 },
    ) +
    forme(tache(43, 0.06, 13, -27, -7), "#1d1210") +
    forme(tache(38, 0.07, 13, -27, -8), "#33201a") +
    semer(46, 38, 9.5, (x, y) => haricot(x, y, parmi(["#2a1512", "#1b0e0d", "#40221c"]), 1.05), {
      x: -27,
      y: -7,
    }) +
    poulet(-40, -22, "#8a3f22", 1.25) +
    poulet(-14, 8, "#7a361d", 1.2) +
    [
      [-12, -26],
      [-44, 8],
      [-26, -4],
    ]
      .map(([x, y]) =>
        rondelle(
          x!,
          y!,
          9.5,
          "#c9513a",
          "#7d2417",
          semer(5, 6, 4, (u, v) => cercle(u, v, 1.2, "#f3b9a0"), { x: x!, y: y! }),
        ),
      )
      .join("") +
    lardons(4, 28, 18, { x: -28, y: -6 }) +
    [
      [-46, 48, -30],
      [-30, 58, 10],
    ]
      .map(([x, y, a]) =>
        poser(
          x!,
          y!,
          a!,
          cercle(1.5, 3, 15, "rgba(40,15,0,.25)") +
            cercle(0, 0, 15, "#f08a1c") +
            cercle(0, 0, 12.8, "#fde2a8") +
            cercle(0, 0, 11.6, "#f9a83a") +
            [0, 45, 90, 135]
              .map((b) => poser(0, 0, b, trait("M-11 0H11", "#fde2a8", 1.4)))
              .join(""),
        ),
      )
      .join(""),
  "macaroni-and-cheese": () =>
    pave(-108, -15, 30, 30, 10, "#7d2a22") +
    pave(78, -15, 30, 30, 10, "#7d2a22") +
    bol("#b5402f", "#7d2a22", "#d9831c") +
    forme(tache(75, 0.03), "#f0a52b") +
    semer(95, 72, 11.5, (x, y) =>
      poser(
        x,
        y,
        entre(0, 360),
        trait("M-8 3C-6 -6 6 -6 8 3", "#b5641a", 8.4) +
          trait("M-8 3C-6 -6 6 -6 8 3", parmi(["#f9c04a", "#f6b236", "#fccf6b"]), 6.4) +
          cercle(8, 3, 2, "#c97a1f") +
          trait("M-6 0C-4 -5 3 -6 5 -3", "#fdeab4", 1.4, 'opacity=".9"'),
      ),
    ) +
    // Le dessus gratiné, puis la chapelure au beurre.
    semer(20, 64, 17, (x, y) =>
      forme(
        tache(entre(5, 10), 0.25, 8, x, y),
        parmi(["#d9801f", "#c76c1a", "#fbd98a"]),
        'opacity=".55"',
      ),
    ) +
    semer(120, 68, 5, (x, y) =>
      poser(
        x,
        y,
        entre(0, 90),
        pave(-1.7, -1.4, entre(2.6, 4), 2.8, 0.8, parmi(["#b9702a", "#dba14e", "#8f4f1c"])),
      ),
    ),
  arepas: () => {
    const galette = (x: number, y: number, r: number) =>
      cercle(x + 2, y + 5, r, "rgba(40,15,0,.32)") +
      cercle(x, y, r, "#d9a54a") +
      forme(tache(r * 0.93, 0.02, 14, x - 0.6, y - 0.8), "#f6e0a2") +
      semer(
        9,
        r * 0.72,
        r * 0.36,
        (u, v) =>
          forme(
            tache(entre(r * 0.1, r * 0.2), 0.3, 8, u, v),
            parmi(["#c98a34", "#b0702a", "#e3b860"]),
            'opacity=".8"',
          ),
        { x, y },
      );
    const garnie = (x: number, y: number, angle: number) =>
      poser(
        x,
        y,
        angle,
        galette(5, 9, 30) +
          // Avocat, poulet effiloché, oignon rouge et coriandre dépassent.
          [-20, 0, 20]
            .map((u) =>
              poser(
                6 + u,
                27 - Math.abs(u) * 0.35,
                90 - u,
                forme(
                  "M-13 0C-11 -9 11 -9 13 0C8 5 -8 5 -13 0Z",
                  "rgba(20,40,0,.35)",
                  'transform="translate(2 1)"',
                ) +
                  forme("M-13 0C-11 -9 11 -9 13 0C8 5 -8 5 -13 0Z", "#5f8f2f") +
                  forme("M-11 0C-9 -7 9 -7 11 0C7 3 -7 3 -11 0Z", "#d3e08a"),
              ),
            )
            .join("") +
          semer(17, 25, 6, (u, v) =>
            v < 2
              ? ""
              : poser(
                  u + 5,
                  v + 9,
                  entre(-50, 50),
                  trait(
                    "M-8 1Q0 -4 8 0",
                    "rgba(60,25,0,.35)",
                    4.4,
                    'transform="translate(.8 1.8)"',
                  ) + trait("M-8 1Q0 -4 8 0", parmi(["#f3dfbd", "#e6c99c", "#fbeed6"]), 3.8),
                ),
          ) +
          oignons(5, 18, ["#a8336b", "#c75a8b"], { x: 6, y: 27 }) +
          galette(-2, -6, 30),
      );
    return (
      assiette("#e6ecea", "#c6d3cf", "#8f4478") +
      garnie(-32, -28, 14) +
      garnie(34, -16, -20) +
      garnie(-10, 34, -6) +
      coriandre(-30, 4, 0.85) +
      coriandre(24, 20, 0.85) +
      coriandre(8, 66, 0.8) +
      quartierDeCitron(48, 48, -24, ["#6ea52f", "#dcecae"], 1.15)
    );
  },
  "poulet-jerk": () => {
    const grille = ["#5a2a14", "#94512a", "#2c1109"] as const;
    const brule = (x: number, y: number, angle: number) =>
      poser(
        x,
        y,
        angle,
        trait("M-16 -11L-10 13M-6 -14L0 14M5 -11L10 9", "#1a0a05", 4, 'opacity=".8"'),
      );
    return (
      assiette("#e9b949", "#c99426", "#8f4478") +
      pilon(-20, -36, -16, grille, 1.18) +
      brule(-28, -34, -16) +
      pilon(26, -2, 158, grille, 1.2) +
      brule(34, -6, 158) +
      pilon(-20, 36, 14, grille, 1.18) +
      brule(-28, 34, 14) +
      semer(30, 58, 8, (x, y) =>
        ovale(x, y, 2.2, 1.1, parmi(["#6d8a45", "#8aa84a", "#45602a"]), entre(0, 180)),
      ) +
      ciboule(9, 56) +
      poser(
        48,
        -48,
        24,
        forme(tache(11, 0.14, 8, 1.5, 3), "rgba(40,15,0,.28)") +
          forme(tache(11, 0.14, 8), "#d9361c") +
          trait("M-5 -5Q0 -2 -1 6M4 -6Q3 0 5 5", "#a8240f", 1.6) +
          trait("M0 -8Q1 -13 6 -14", "#5d7a2c", 3.2),
      ) +
      quartierDeCitron(42, 48, -26, ["#6ea52f", "#dcecae"], 1.2) +
      quartierDeCitron(66, 24, -70, ["#6ea52f", "#dcecae"], 1.05)
    );
  },
  poutine: () =>
    bol("#5d6b78", "#434e59", "#7a4217") +
    semer(62, 62, 10, (x, y) =>
      baton(
        x,
        y,
        entre(0, 180),
        [parmi(["#eeb84c", "#e3a63a", "#f3c662"]), "#fbe3a4"],
        entre(32, 44),
        9.5,
      ),
    ) +
    // La sauce brune nappe les frites sans les cacher.
    forme(tache(44, 0.2, 13, -2, 0), "#6d3414", 'opacity=".9"') +
    forme(tache(38, 0.2, 13, -3, -2), "#8a4a1f", 'opacity=".9"') +
    semer(
      9,
      58,
      22,
      (x, y) => forme(tache(entre(7, 12), 0.25, 9, x, y), "#7a3f18", 'opacity=".88"'),
      { vide: 34 },
    ) +
    trait("M-30 -14C-24 -30 0 -34 18 -24", "#c98a52", 4, 'opacity=".7"') +
    semer(13, 36, 17, (x, y) =>
      baton(x, y, entre(0, 180), ["#e3a63a", "#fbe3a4"], entre(24, 32), 9),
    ) +
    semer(
      17,
      56,
      20,
      (x, y) =>
        forme(tache(9, 0.16, 8, x + 1.5, y + 3), "rgba(40,10,0,.4)") +
        forme(tache(9, 0.16, 8, x, y), "#efe0bd") +
        forme(tache(7.4, 0.16, 8, x - 0.8, y - 1), "#fffbee"),
    ),
};
