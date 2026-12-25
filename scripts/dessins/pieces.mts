/**
 * Les pièces des dessins de plats : une vaisselle, un fond et des garnitures vus de dessus, à plat,
 * lumière en haut à gauche. Tout est en coordonnées de -100 à 100, centré sur l'assiette.
 */

/** Hasard répétable : le même plat donne toujours le même dessin. */
let etat = 1;
export function graine(mot: string): void {
  etat = [...mot].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
}
const hasard = () => (etat = (etat * 1664525 + 1013904223) >>> 0) / 4294967296;
export const entre = (a: number, b: number) => a + (b - a) * hasard();
export const parmi = (liste: readonly string[]) => liste[Math.floor(hasard() * liste.length)]!;

const n = (x: number) => Math.round(x * 10) / 10;

// Formes de base
export const cercle = (x: number, y: number, r: number, couleur: string, attributs = "") =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${couleur}" ${attributs}/>`;
export const ovale = (
  x: number,
  y: number,
  rx: number,
  ry: number,
  couleur: string,
  angle = 0,
  attributs = "",
) =>
  `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${couleur}" transform="rotate(${n(angle)} ${n(x)} ${n(y)})" ${attributs}/>`;
export const forme = (trace: string, couleur: string, attributs = "") =>
  `<path d="${trace}" fill="${couleur}" ${attributs}/>`;
export const trait = (trace: string, couleur: string, epaisseur: number, attributs = "") =>
  `<path d="${trace}" fill="none" stroke="${couleur}" stroke-width="${epaisseur}" stroke-linecap="round" stroke-linejoin="round" ${attributs}/>`;
export const pave = (
  x: number,
  y: number,
  l: number,
  h: number,
  rayon: number,
  couleur: string,
  attributs = "",
) =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(l)}" height="${n(h)}" rx="${rayon}" fill="${couleur}" ${attributs}/>`;
/** Pose un dessin à un endroit, tourné et mis à l'échelle. */
export const poser = (x: number, y: number, angle: number, dessin: string, echelle = 1) =>
  `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle)}) scale(${echelle})">${dessin}</g>`;

type Zone = { x?: number; y?: number; vide?: number };

/** Répartit `nombre` éléments dans un disque sans qu'ils se touchent ; `vide` : rayon du trou. */
export function semer(
  nombre: number,
  rayon: number,
  ecart: number,
  dessin: (x: number, y: number) => string,
  { x: x0 = 0, y: y0 = 0, vide = 0 }: Zone = {},
): string {
  const places: [number, number][] = [];
  let rendu = "";
  for (let essai = 0; essai < nombre * 40 && places.length < nombre; essai++) {
    const angle = entre(0, 2 * Math.PI);
    const r = vide + (rayon - vide) * Math.sqrt(hasard());
    const x = x0 + r * Math.cos(angle);
    const y = y0 + r * Math.sin(angle);
    if (places.every(([u, v]) => (u - x) ** 2 + (v - y) ** 2 > ecart ** 2)) {
      places.push([x, y]);
      rendu += dessin(x, y);
    }
  }
  return rendu;
}

/** Contour d'une tache aux bords souples (sauce, riz, œuf…). */
export function tache(rayon: number, irregulier = 0.06, points = 12, x = 0, y = 0, aplati = 1) {
  const bord = Array.from({ length: points }, (_, i) => {
    const angle = (i / points) * 2 * Math.PI;
    const r = rayon * entre(1 - irregulier, 1 + irregulier);
    return [x + r * Math.cos(angle), y + r * aplati * Math.sin(angle)] as const;
  });
  const milieu = (i: number) => {
    const a = bord[i % points]!;
    const b = bord[(i + 1) % points]!;
    return `${n((a[0] + b[0]) / 2)} ${n((a[1] + b[1]) / 2)}`;
  };
  const courbes = bord.map((_, i) => {
    const p = bord[(i + 1) % points]!;
    return `Q${n(p[0])} ${n(p[1])} ${milieu(i + 1)}`;
  });
  return `M${milieu(0)}${courbes.join("")}Z`;
}

// Vaisselle
export const OMBRE = "rgba(20,15,5,.2)";
export const bol = (bord: string, paroi: string, fond: string) =>
  cercle(4, 8, 93, OMBRE) +
  cercle(0, 0, 92, bord) +
  cercle(0, 0, 84, paroi) +
  cercle(2, 3, 79, fond) +
  trait("M-62 -61A87 87 0 0 1 20 -85", "#fff", 3.5, 'opacity=".45"');
export const assiette = (couleur = "#fbf8f1", creux = "#ece5d6", lisere?: string) =>
  cercle(4, 8, 95, OMBRE) +
  cercle(0, 0, 94, couleur) +
  (lisere ? `<circle r="88" fill="none" stroke="${lisere}" stroke-width="3"/>` : "") +
  cercle(0, 0, 70, creux) +
  cercle(1.5, 2.5, 68, couleur);
export const poele = (fond: string) =>
  poser(
    0,
    0,
    38,
    pave(70, -8, 86, 22, 10, OMBRE) +
      pave(70, -12, 84, 21, 10, "#33373c") +
      cercle(142, -1.5, 4.5, "#5b6067"),
  ) +
  cercle(4, 8, 89, OMBRE) +
  cercle(0, 0, 88, "#33373c") +
  cercle(0, 0, 80, "#1f2226") +
  cercle(1, 2, 77, fond) +
  trait("M-60 -57A83 83 0 0 1 14 -82", "#fff", 3, 'opacity=".3"');

// Garnitures
export const feuille = (couleur: string, nervure: string, l = 11) =>
  forme(
    `M0 0C${l * 0.3} ${-l * 0.5} ${l * 0.8} ${-l * 0.45} ${l} 0C${l * 0.8} ${l * 0.45} ${l * 0.3} ${l * 0.5} 0 0Z`,
    couleur,
  ) + trait(`M1 0H${l * 0.8}`, nervure, 0.8);

export const coriandre = (x: number, y: number, echelle = 1) => {
  const lobe = "M0 0C2 -5 6 -8 9 -6C11 -8 14 -5 12 -3C16 -2 16 2 12 3C14 5 11 8 9 6C6 8 2 5 0 0Z";
  const folioles = [0, 72, -72].map((a) =>
    poser(0, 0, a, forme(lobe, "#3f8a3c") + trait("M0 0H9", "#2c6a2f", 0.9)),
  );
  return poser(x, y, entre(0, 360), folioles.join(""), echelle);
};

export const herbesHachees = (nombre: number, rayon: number, zone?: Zone) =>
  semer(
    nombre,
    rayon,
    5,
    (x, y) =>
      poser(x, y, entre(0, 360), pave(-2.6, -1.6, 5.2, 3.2, 1, parmi(["#4d9a3f", "#357a31"]))),
    zone,
  );

export const ciboule = (nombre: number, rayon: number, zone?: Zone) =>
  semer(
    nombre,
    rayon,
    10,
    (x, y) => {
      const r = entre(3.2, 4.6);
      return (
        cercle(x + 0.8, y + 1.2, r, "rgba(0,0,0,.18)") +
        cercle(x, y, r, parmi(["#5ba648", "#86bf5c"])) +
        cercle(x, y, r * 0.5, "#d9ecb9")
      );
    },
    zone,
  );

export const grainsDeRiz = (
  nombre: number,
  rayon: number,
  couleurs: readonly string[],
  ecart = 5.5,
  zone?: Zone,
) =>
  semer(
    nombre,
    rayon,
    ecart,
    (x, y) => ovale(x, y, 3.9, 1.5, parmi(couleurs), entre(0, 180)),
    zone,
  );

export const oeuf = (x: number, y: number, r = 24, jaune = "#f6a81c") =>
  forme(tache(r * 1.02, 0.09, 9, x + 1, y + 2.5), "rgba(0,0,0,.18)") +
  forme(tache(r, 0.09, 9, x, y), "#fffdf6") +
  cercle(x + 1, y + 1.5, r * 0.44, "#d98911") +
  cercle(x, y, r * 0.43, jaune) +
  ovale(x - r * 0.14, y - r * 0.17, r * 0.13, r * 0.08, "#fff", -35, 'opacity=".85"');

export const poisChiche = (x: number, y: number, couleur = "#e3b765") =>
  cercle(x + 1.2, y + 2, 8, "rgba(60,20,0,.28)") +
  poser(
    x,
    y,
    entre(0, 360),
    cercle(0, 0, 8, couleur) +
      forme("M6.4 -4.4Q10.4 0 6.4 4.4Z", couleur) +
      trait("M-1 -5Q3 0 -1 5", "#c08f3e", 1.2),
  ) +
  ovale(x - 2.4, y - 3, 2.3, 1.4, "#fff", -35, 'opacity=".5"');

export const piment = (x: number, y: number, angle: number, echelle = 1) =>
  poser(
    x,
    y,
    angle,
    forme("M-22 3C-16 -4 6 -5 24 6C8 9 -12 12 -22 5Z", "rgba(0,0,0,.2)") +
      forme("M-22 0C-16 -8 6 -9 24 2C8 4 -12 8 -22 0Z", "#b3261e") +
      trait("M-14 -3C-6 -5 4 -4 10 -1.5", "#fff", 1.6, 'opacity=".45"') +
      trait("M-21 0Q-26 -1 -29 -5", "#6c7a2c", 3),
    echelle,
  );

export const quartierDeCitron = (
  x: number,
  y: number,
  angle: number,
  [ecorce, pulpe]: readonly [string, string] = ["#f3cf3a", "#fff3b0"],
  echelle = 1,
) => {
  const cloisons = [30, 60, 90, 120, 150].map((a) => {
    const rad = (a * Math.PI) / 180;
    return trait(`M0 -1L${n(14 * Math.cos(rad))} ${n(-1 - 14 * Math.sin(rad))}`, ecorce, 1.3);
  });
  return poser(
    x,
    y,
    angle,
    forme("M-16 3A18 18 0 0 1 20 3Z", "rgba(0,0,0,.2)") +
      forme("M-18 0A18 18 0 0 1 18 0Z", ecorce) +
      forme("M-15.5 -1A15.5 15.5 0 0 1 15.5 -1Z", pulpe) +
      cloisons.join(""),
    echelle,
  );
};

/** Légumes ou viande coupés en dés. */
export const des = (
  nombre: number,
  rayon: number,
  couleurs: readonly string[],
  cote = 9,
  ecart = 12,
) =>
  semer(nombre, rayon, ecart, (x, y) => {
    const couleur = parmi(couleurs);
    const c = cote * entre(0.85, 1.15);
    return poser(
      x,
      y,
      entre(0, 90),
      pave(-c / 2 + 1, -c / 2 + 2, c, c, 2, "rgba(40,15,0,.25)") +
        pave(-c / 2, -c / 2, c, c, 2, couleur) +
        pave(-c / 2 + 1.4, -c / 2 + 1.4, c * 0.5, 1.7, 0.8, "#fff", 'opacity=".4"'),
    );
  });

export const poulet = (x: number, y: number, couleur: string, echelle = 1) => {
  const angle = entre(0, 360);
  const morceau =
    "M-14 0C-14 -11 -4 -10.5 0 -8.7C8.4 -12.6 15.4 -4.2 14 2.8C11.2 11.2 2.8 8.4 -2.8 9.8C-11.2 11.2 -14 7 -14 0Z";
  return (
    poser(x + 1.5, y + 3, angle, forme(morceau, "rgba(40,15,0,.3)"), echelle) +
    poser(
      x,
      y,
      angle,
      forme(morceau, couleur) +
        trait("M-7 -3Q0 -8 7 -4", "#fff", 1.8, 'opacity=".35"') +
        trait("M-6 4Q0 1 6 5", "#a8662a", 1.6, 'opacity=".6"'),
      echelle,
    )
  );
};

/** Rondelle avec sa peau (carotte, concombre, tomate, aubergine). */
export const rondelle = (
  x: number,
  y: number,
  r: number,
  chair: string,
  peau: string,
  coeur = "",
) =>
  cercle(x + 1, y + 2, r, "rgba(0,0,0,.18)") +
  cercle(x, y, r, peau) +
  cercle(x, y, r * 0.84, chair) +
  coeur;

export const gouttesDHuile = (nombre: number, rayon: number, couleur: string, taille = [2, 5]) =>
  semer(nombre, rayon, 11, (x, y) =>
    cercle(x, y, entre(taille[0]!, taille[1]!), couleur, 'opacity=".75"'),
  );

/** Un nid de pâtes : des arcs de cercle, chacun avec son bord plus foncé. */
export const spaghettis = (
  nombre: number,
  couleurs: readonly string[] = ["#f6d27c", "#efc263", "#fbe09a"],
  bord = "#b97c22",
  largeur = 3.8,
) =>
  Array.from({ length: nombre }, (_, i) => {
    const r = 10 + (i % 10) * 5;
    const angle = entre(0, 360);
    const fin = entre(1.6, 3.2);
    const arc = `M${r} 0A${r} ${r} 0 0 1 ${(r * Math.cos(fin)).toFixed(1)} ${(r * Math.sin(fin)).toFixed(1)}`;
    return poser(
      entre(-5, 5),
      entre(-5, 5),
      angle,
      trait(arc, bord, largeur + 1.6) + trait(arc, parmi(couleurs), largeur),
    );
  }).join("");
/** Des nouilles de riz, plates et larges. */
export const nouilles = (nombre: number, couleurs: readonly string[], bord: string) =>
  spaghettis(nombre, couleurs, bord, 6.4);

// Pièces des recettes de base
/** Filaments d'oignon fondu ou cru. */
export const oignons = (nombre: number, rayon: number, couleurs: readonly string[], zone?: Zone) =>
  semer(
    nombre,
    rayon,
    7,
    (x, y) => {
      const l = entre(8, 13);
      const arc = `M${n(-l)} 1C${n(-l * 0.6)} ${n(-l * 0.7)} ${n(l * 0.6)} ${n(-l * 0.7)} ${n(l)} 1`;
      return poser(
        x,
        y,
        entre(0, 360),
        trait(arc, "rgba(60,30,0,.2)", 4, 'transform="translate(1 2)"') +
          trait(arc, parmi(couleurs), 3.4),
      );
    },
    zone,
  );

export const olive = (x: number, y: number) =>
  poser(
    x,
    y,
    entre(0, 360),
    ovale(1, 2.5, 9, 7, "rgba(40,20,0,.28)") +
      ovale(0, 0, 9, 7, parmi(["#8d9a3a", "#7c8a30"])) +
      cercle(5.5, 0, 2, "#4d5a1c") +
      ovale(-3, -3, 3, 1.4, "#fff", -20, 'opacity=".5"'),
  );

export const champignon = (x: number, y: number, echelle = 1) => {
  const lame = "M-10 1C-11 -9 11 -9 10 1C10 4 5 4 4 2L4 9Q0 11 -4 9L-4 2C-5 4 -10 4 -10 1Z";
  const angle = entre(0, 360);
  return (
    poser(x + 1, y + 2.5, angle, forme(lame, "rgba(40,15,0,.3)"), echelle) +
    poser(
      x,
      y,
      angle,
      forme(lame, "#e9d3b0") + trait("M-9 -1C-9 -7.5 9 -7.5 9 -1", "#a9794a", 2),
      echelle,
    )
  );
};

export const lardons = (nombre: number, rayon: number, ecart = 14, zone?: Zone) =>
  semer(
    nombre,
    rayon,
    ecart,
    (x, y) =>
      poser(
        x,
        y,
        entre(0, 180),
        pave(-6, -1.5, 13, 7, 2, "rgba(40,15,0,.28)") +
          pave(-7, -3.5, 13, 7, 2, parmi(["#c4604a", "#b5523c"])) +
          pave(-7, -1.2, 13, 2, 1, "#f0c0a0"),
      ),
    zone,
  );

export const crevette = (x: number, y: number, angle: number, echelle = 1) => {
  const corps = "M-15 7C-19 -9 0 -18 13 -8C17 -4 15 2 10 1C3 -5 -5 -3 -6 6C-7 12 -14 13 -15 7Z";
  return poser(
    x,
    y,
    angle,
    forme(corps, "rgba(40,15,0,.28)", 'transform="translate(1.5 3)"') +
      forme(corps, "#f0855a") +
      trait("M-12 -1L-6 1M-7 -8L-3 -3M1 -11L2 -5M9 -9L8 -4", "#fbc7a8", 2) +
      forme("M-12 9L-19 15L-11 17L-6 12Z", "#d95f3a"),
    echelle,
  );
};

/** Germes de haricot mungo : une tige blanche, une tête jaune. */
export const germes = (nombre: number, rayon: number, zone?: Zone) =>
  semer(
    nombre,
    rayon,
    7,
    (x, y) =>
      poser(
        x,
        y,
        entre(0, 360),
        trait("M-9 2Q0 -6 8 0", "rgba(50,30,0,.2)", 3.4, 'transform="translate(1 2)"') +
          trait("M-9 2Q0 -6 8 0", "#fbf6e4", 2.8) +
          ovale(9, 0.5, 3.2, 2.3, "#e6cc62", 20),
      ),
    zone,
  );

export const basilic = (x: number, y: number, angle = 0, echelle = 1) =>
  poser(
    x,
    y,
    angle,
    [
      [0, 27],
      [168, 23],
      [82, 13],
      [258, 11],
    ]
      .map(([a, longueur]) =>
        poser(0, 0, a!, feuille(longueur! > 20 ? "#2f7a3a" : "#58a552", "#1c5426", longueur)),
      )
      .join(""),
    echelle,
  );

/** Un bâtonnet de légume, une frite : ombre, chair, reflet. */
export const baton = (
  x: number,
  y: number,
  angle: number,
  [chair, reflet]: readonly [string, string],
  l = 34,
  h = 9,
) =>
  poser(
    x,
    y,
    angle,
    pave(-l / 2 + 1, -h / 2 + 3, l, h, h * 0.4, "rgba(40,15,0,.28)") +
      pave(-l / 2, -h / 2, l, h, h * 0.4, chair) +
      pave(-l / 2 + 3, -h / 2 + 1.6, l - 8, h * 0.24, 1, reflet, 'opacity=".8"'),
  );

/** Un quartier de chou, feuilles serrées autour du trognon. */
export const chou = (x: number, y: number, angle: number, echelle = 1) =>
  poser(
    x,
    y,
    angle,
    forme(
      "M-22 12C-24 -14 24 -14 22 12Q0 20 -22 12Z",
      "rgba(40,20,0,.28)",
      'transform="translate(1.5 3)"',
    ) +
      forme("M-22 12C-24 -14 24 -14 22 12Q0 20 -22 12Z", "#b9cf86") +
      forme("M-17 11C-18 -9 18 -9 17 11Q0 17 -17 11Z", "#dbe6b0") +
      trait(
        "M0 13V-1M-3 13C-6 5 -10 3 -13 4M3 13C6 5 10 3 13 4M-2 9C-4 2 -6 -1 -8 -2M2 9C4 2 6 -1 8 -2",
        "#a7bf70",
        1.4,
      ),
    echelle,
  );

/** Une feuille de laitue aux bords frisés. */
export const laitue = (x: number, y: number, rayon: number, angle = 0) => {
  const bord = tache(rayon, 0.16, 18);
  const [a, b, c] = [n(rayon * 0.7), n(rayon * 0.3), n(rayon * 0.1)];
  const nervures = `M-${a} 0H${n(rayon * 0.6)}M-${b} 0L${c} -${n(rayon * 0.5)}M-${b} 0L${c} ${n(rayon * 0.5)}`;
  return (
    poser(x + 1.5, y + 3.5, angle, forme(bord, "rgba(20,30,0,.25)")) +
    poser(
      x,
      y,
      angle,
      forme(bord, "#6fae45") +
        forme(tache(rayon * 0.8, 0.14, 16), "#93c95f") +
        trait(nervures, "#d3ebaa", 2.2),
    )
  );
};

export const cacahuete = (x: number, y: number) =>
  poser(
    x,
    y,
    entre(0, 180),
    ovale(1, 2.2, 7, 4.4, "rgba(40,15,0,.3)") +
      ovale(0, 0, 7, 4.4, parmi(["#e8c585", "#dcb26c"])) +
      trait("M-4.5 0H4.5", "#b98a45", 1) +
      ovale(-2, -2, 2.6, 0.9, "#fff", 0, 'opacity=".5"'),
  );

/** Une petite coupelle de sauce, posée à côté du plat. */
export const coupelle = (
  x: number,
  y: number,
  r: number,
  [bord, paroi, sauce]: readonly [string, string, string],
) =>
  cercle(x + 2, y + 4.5, r, "rgba(40,15,0,.25)") +
  cercle(x, y, r, bord) +
  cercle(x, y, r * 0.86, paroi) +
  cercle(x + 0.6, y + 1, r * 0.79, sauce) +
  trait(
    `M${n(x - r * 0.52)} ${n(y - r * 0.2)}Q${n(x - r * 0.4)} ${n(y - r * 0.5)} ${n(x - r * 0.05)} ${n(y - r * 0.55)}`,
    "#fff",
    1.8,
    'opacity=".5"',
  );

/** Un plat à four rectangulaire avec ses deux poignées ; l'intérieur va de -78 à 78 et de -56 à 56. */
export const platAFour = (email: string, paroi: string, fond: string) =>
  pave(-92, -62, 192, 142, 18, OMBRE) +
  pave(-108, -20, 24, 40, 10, paroi) +
  pave(84, -20, 24, 40, 10, paroi) +
  pave(-94, -70, 188, 140, 18, email) +
  pave(-84, -61, 168, 122, 12, paroi) +
  pave(-80, -57, 160, 114, 10, fond);

/** Une surface gratinée aux bords souples, dans un plat à four. */
export const contour = (l: number, h: number) =>
  `M${-l + 8} ${-h}Q0 ${-h + 2} ${l - 8} ${-h}Q${l} ${-h} ${l} ${-h + 8}Q${l - 2} 0 ${l} ${h - 8}Q${l} ${h} ${l - 8} ${h}Q0 ${h - 2} ${-l + 8} ${h}Q${-l} ${h} ${-l} ${h - 8}Q${-l + 2} 0 ${-l} ${-h + 8}Q${-l} ${-h} ${-l + 8} ${-h}Z`;

/** Un brin d'aneth. */
export const aneth = (x: number, y: number, angle: number, echelle = 1) =>
  poser(
    x,
    y,
    angle,
    trait("M-14 0H12", "#3f7f35", 1.6) +
      [-9, -4, 1, 6]
        .map((u) =>
          trait(
            `M${u} 0L${u + 6} -8M${u + 3} -4L${u + 9} -5M${u} 0L${u + 6} 8M${u + 3} 4L${u + 9} 5`,
            "#4f9a3c",
            1.2,
          ),
        )
        .join("") +
      trait("M10 0L17 -3M10 0L18 1M10 0L16 4", "#5ba648", 1.2),
    echelle,
  );

/** Une cuisse ou un pilon de volaille, l'os à droite. */
export const pilon = (
  x: number,
  y: number,
  angle: number,
  [chair, clair, sombre]: readonly [string, string, string],
  echelle = 1,
) => {
  const viande =
    "M-34 2C-36 -18 -14 -24 2 -16C14 -10 22 -6 30 -4L30 5C20 7 14 14 2 19C-14 25 -32 20 -34 2Z";
  return (
    poser(
      x + 2,
      y + 4.5,
      angle,
      forme(viande, "rgba(30,10,0,.32)") + pave(26, -3.5, 20, 7, 3, "rgba(30,10,0,.32)"),
      echelle,
    ) +
    poser(
      x,
      y,
      angle,
      pave(24, -3.6, 21, 7.2, 3, "#f3e6cc") +
        cercle(45, -3, 4.4, "#f3e6cc") +
        cercle(45, 3, 4.4, "#e6d3b0") +
        forme(viande, sombre) +
        forme(viande, chair, 'transform="translate(-1 -1.2) scale(.93)"') +
        forme(
          "M-26 -4C-24 -15 -10 -17 0 -11C6 -8 2 -3 -6 -5C-14 -7 -20 0 -26 -4Z",
          clair,
          'opacity=".75"',
        ),
      echelle,
    )
  );
};

/** Une moule ouverte, sa chair orange dans sa coquille. */
export const moule = (x: number, y: number, angle: number, echelle = 1) => {
  const coquille = "M-20 3C-18 -12 4 -16 18 -7C24 -2 22 8 12 11C-2 15 -18 12 -20 3Z";
  return poser(
    x,
    y,
    angle,
    forme(coquille, "rgba(10,10,20,.35)", 'transform="translate(1.5 3.5)"') +
      forme(coquille, "#1d2433") +
      forme(coquille, "#8fa0b8", 'transform="translate(.5 .3) scale(.87)"') +
      forme(coquille, "#c9d3de", 'transform="translate(1 .6) scale(.74)"') +
      forme("M-10 3C-9 -5 4 -8 12 -3C16 0 13 6 7 7C-1 9 -10 8 -10 3Z", "#e58a35") +
      trait("M-6 3C-3 -2 5 -3 10 0", "#f9bd78", 2),
    echelle,
  );
};

/** Un demi-œuf, blanc cuit et jaune coulant ou dur. */
export const demiOeuf = (x: number, y: number, angle: number, jaune = "#f2a21c", echelle = 1) =>
  poser(
    x,
    y,
    angle,
    ovale(1.5, 3, 16, 12.5, "rgba(40,20,0,.28)") +
      ovale(0, 0, 16, 12.5, "#e9e0cc") +
      ovale(-0.4, -0.6, 14.8, 11.4, "#fffdf6") +
      ovale(-1.5, 0, 7.6, 7, jaune) +
      ovale(-3.6, -2.4, 2.4, 1.4, "#fff", -30, 'opacity=".6"'),
    echelle,
  );

/** Un haricot sec cuit, brillant. */
export const haricot = (x: number, y: number, couleur: string, echelle = 1) =>
  poser(
    x,
    y,
    entre(0, 360),
    forme(
      "M-6 1C-7 -5 7 -5 6 1C6 5 2 4 0 2.5C-2 4 -6 5 -6 1Z",
      "rgba(0,0,0,.3)",
      'transform="translate(1 2)"',
    ) +
      forme("M-6 1C-7 -5 7 -5 6 1C6 5 2 4 0 2.5C-2 4 -6 5 -6 1Z", couleur) +
      trait("M-3 -1.4Q0 -3 3 -1.6", "#fff", 1.1, 'opacity=".45"'),
    echelle,
  );

/** Petits oignons grelots entiers. */
export const grelot = (x: number, y: number) =>
  cercle(x + 1.5, y + 3, 9.5, "rgba(20,5,0,.35)") +
  cercle(x, y, 9.5, "#f0dcb4") +
  trait(`M${x + 1} ${y - 7}Q${x + 7} ${y} ${x + 1} ${y + 7}`, "#d4b077", 1.4) +
  ovale(x - 3, y - 4, 2.6, 1.5, "#fff", -30, 'opacity=".8"');

/** Un quartier de tomate et ses pépins. */
export const quartierDeTomate = (x: number, y: number, angle: number) =>
  poser(
    x,
    y,
    angle,
    forme(
      "M-19 6C-16 -14 16 -14 19 6C10 13 -10 13 -19 6Z",
      "rgba(40,10,0,.28)",
      'transform="translate(1.5 3)"',
    ) +
      forme("M-19 6C-16 -14 16 -14 19 6C10 13 -10 13 -19 6Z", "#c92f1f") +
      forme("M-15 5C-12 -9 12 -9 15 5C8 9 -8 9 -15 5Z", "#ee6148") +
      ovale(-6, 2, 4.4, 2.8, "#f9a986", -20) +
      ovale(6, 2, 4.4, 2.8, "#f9a986", 20),
  );

/** Une fraise coupée en deux. */
export const fraise = (x: number, y: number, angle: number, echelle = 1) => {
  const chair = "M0 17C-13 9 -17 -4 -11 -10C-6 -14 6 -14 11 -10C17 -4 13 9 0 17Z";
  return poser(
    x,
    y,
    angle,
    forme(chair, "rgba(50,0,0,.3)", 'transform="translate(1.5 3)"') +
      forme(chair, "#c81f2d") +
      forme(chair, "#ee5a55", 'transform="translate(0 -.4) scale(.78)"') +
      forme("M0 8C-5 4 -6 -3 0 -7C6 -3 5 4 0 8Z", "#fbd0c4") +
      forme("M-10 -10L-4 -15L0 -11L4 -15L10 -10L0 -7Z", "#4f9a3c"),
    echelle,
  );
};

/** Un bâton de cannelle roulé. */
export const cannelle = (x: number, y: number, angle: number, l = 40) =>
  poser(
    x,
    y,
    angle,
    pave(-l / 2 + 1, -2, l, 10, 4, "rgba(30,10,0,.3)") +
      pave(-l / 2, -5, l, 10, 4, "#8a4f27") +
      pave(-l / 2, -5, l, 4.4, 2.2, "#b5733f") +
      trait(`M${-l / 2 + 2} 0H${l / 2 - 2}`, "#5a2f14", 1.2),
  );

/** Un ravioli rond, plissé sur le dessus. */
export const momo = (x: number, y: number, r: number, angle = 0) =>
  poser(
    x,
    y,
    angle,
    cercle(1.5, 4, r, "rgba(40,20,0,.32)") +
      cercle(0, 0, r, "#dcc79c") +
      cercle(-0.5, -0.8, r * 0.94, "#f8ecd0") +
      Array.from({ length: 11 }, (_, i) => {
        const a = (i / 11) * 2 * Math.PI;
        const [u, v] = [Math.cos(a), Math.sin(a)];
        const [s, t] = [Math.cos(a + 0.5), Math.sin(a + 0.5)];
        return trait(
          `M${n(r * 0.16 * u)} ${n(r * 0.16 * v)}Q${n(r * 0.5 * u)} ${n(r * 0.5 * v)} ${n(r * 0.78 * s)} ${n(r * 0.78 * t)}`,
          "#cdb381",
          1.8,
        );
      }).join("") +
      cercle(0, 0, r * 0.15, "#b99c68"),
  );

/** Les dessins d'une région : l'adresse de la recette, et de quoi la dessiner. */
export type Dessins = Record<string, () => string>;
