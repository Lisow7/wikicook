import {
  OMBRE,
  assiette,
  bol,
  cercle,
  coriandre,
  des,
  entre,
  forme,
  laitue,
  oignons,
  ovale,
  parmi,
  pave,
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
};
