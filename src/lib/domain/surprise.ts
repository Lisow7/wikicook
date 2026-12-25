/**
 * « Surprends-moi » (planche « Surprendre, sauver, prévoir », la cloche) : un plat tiré au sort, avec
 * une envie si on en a une. Le tirage se fait sur l'appareil ; « ma table » écarte ses plats avant.
 * Ce qui se lit dans la fiche est dans `envies.ts`, qui ne va pas au navigateur.
 */
export const ENVIES = ["vite", "mijote", "frais", "releve"] as const;
export type Envie = (typeof ENVIES)[number];

/** Ce que la page retient dans l'historique : revenir d'une recette retrouve la cloche levée. */
export type Etat = {
  envie: Envie | null;
  /** Le plat sous la cloche. Vide : à tirer. */
  ici: string;
  /** Levée ; levée sans plat : elle se repose et se relève sur le suivant. */
  levee: boolean;
  /** Les plats déjà vus, le dernier à la fin. */
  vus: readonly string[];
};

export function lireEtat(texte: string): Etat {
  const [envie = "", ici = "", levee = "", vus = ""] = texte.split("|");
  return {
    envie: ENVIES.find((e) => e === envie) ?? null,
    ici,
    levee: levee === "1",
    vus: vus.split(" ").filter(Boolean),
  };
}

export const ecrireEtat = ({ envie, ici, levee, vus }: Etat) =>
  [envie ?? "", ici, levee ? "1" : "", vus.join(" ")].join("|");

/** Ajoute un plat aux « déjà vus », sans doublon. */
export const voir = (vus: readonly string[], slug: string) =>
  slug ? [...vus.filter((v) => v !== slug), slug] : [...vus];

/**
 * Le plat suivant : jamais vu si possible, et d'une autre région que le dernier. Quand tout a été
 * vu, on recommence, sans redonner le dernier.
 */
export function tirer<P extends { slug: string; region: string }>(
  plats: readonly P[],
  vus: readonly string[],
  region?: string,
  hasard = Math.random,
): P | undefined {
  const preferer = (liste: readonly P[], garde: (p: P) => boolean) => {
    const gardes = liste.filter(garde);
    return gardes.length ? gardes : liste;
  };
  const autres = preferer(plats, (p) => p.slug !== vus.at(-1));
  const neufs = preferer(autres, (p) => !vus.includes(p.slug));
  const ailleurs = preferer(neufs, (p) => p.region !== region);
  return ailleurs[Math.floor(hasard() * ailleurs.length)];
}
