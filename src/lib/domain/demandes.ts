/**
 * « Je veux cette recette » et l'ardoise (planche « Toutes les recettes ») : les recettes demandées
 * par les visiteurs, une voix par personne. Une demande n'est affichée qu'après l'accord d'un
 * relecteur.
 */
import { tousLesMots } from "./recherche.ts";
import { normaliser } from "./normaliser.ts";

export const LIMITES_DEMANDE = { nomMin: 2, nom: 80, paysMin: 2, pays: 60 } as const;

/** Une ligne de l'ardoise, telle que tout le monde la lit. */
export interface DemandeAffichee {
  id: string;
  nom: string;
  pays: string | null;
  /** `writing` : quelqu'un l'écrit, on ne vote plus. */
  statut: "listed" | "writing";
  voix: number;
}

/** Une ligne de « Ma participation ». */
export interface MaDemande {
  id: string;
  nom: string;
  statut: "pending" | "listed" | "writing" | "published" | "refused";
  voix: number;
  reponse: string | null;
  region: string | null;
  slug: string | null;
  /** Demandée par la personne, ou seulement soutenue d'une voix. */
  a_moi: boolean;
  cree_le: string;
}

/** Le plat écrit se lit : au moins deux lettres ou chiffres une fois les accents retirés. */
export const nomValable = (nom: string): boolean =>
  normaliser(nom).length >= LIMITES_DEMANDE.nomMin && nom.trim().length <= LIMITES_DEMANDE.nom;

/**
 * La demande de l'ardoise que cette saisie vise sans doute : le même nom, sinon la plus demandée
 * dont le nom contient chaque mot tapé (« pho » pour « Phở bò »). Trois lettres au moins : « po »
 * ne veut pas dire « Pho ».
 */
export function demandeVisee<D extends Pick<DemandeAffichee, "nom" | "voix">>(
  saisie: string,
  demandes: readonly D[],
): D | undefined {
  const cle = normaliser(saisie);
  if (!cle) return undefined;
  const memeNom = demandes.find((d) => normaliser(d.nom) === cle);
  if (memeNom || cle.length < 3) return memeNom;
  return demandes
    .filter((d) => tousLesMots(saisie, [d.nom]))
    .reduce<D | undefined>((m, d) => (m && m.voix >= d.voix ? m : d), undefined);
}

/** Une voix donnée ou retirée sur cet appareil, et le nombre rendu par la base à ce moment. */
export interface Voix {
  moi: boolean;
  n: number;
  /** Quand (millisecondes). */
  le: number;
}

/** Ce que l'appareil retient : ses voix, et une demande qui attend le réseau. */
export interface CarnetDemandes {
  voix: Record<string, Voix>;
  attente: { nom: string; pays: string } | null;
}

export const CARNET_VIDE: CarnetDemandes = { voix: {}, attente: null };

/** Relit ce que l'appareil a gardé ; tout ce qui n'a pas la bonne forme est ignoré. */
export function lireCarnetDemandes(texte: string | null): CarnetDemandes {
  let lu: unknown;
  try {
    lu = JSON.parse(texte ?? "null");
  } catch {
    return CARNET_VIDE;
  }
  if (typeof lu !== "object" || lu === null) return CARNET_VIDE;
  const { voix, attente } = lu as { voix?: unknown; attente?: unknown };
  const a = attente as { nom?: unknown; pays?: unknown } | null | undefined;
  return {
    voix:
      typeof voix === "object" && voix !== null
        ? Object.fromEntries(
            Object.entries(voix as Record<string, Partial<Voix> | null>).flatMap(([id, v]) =>
              typeof v?.moi === "boolean" && Number.isInteger(v.n) && Number.isInteger(v.le)
                ? [[id, { moi: v.moi, n: v.n!, le: v.le! }]]
                : [],
            ),
          )
        : {},
    attente:
      typeof a?.nom === "string" && nomValable(a.nom)
        ? { nom: a.nom, pays: typeof a.pays === "string" ? a.pays : "" }
        : null,
  };
}

/** La page de l'ardoise se relit au plus toutes les 5 minutes : le double, par prudence. */
const PAGE_A_JOUR = 10 * 60_000;

/**
 * Le nombre de voix à montrer. La page est gardée quelques minutes : juste après un vote, c'est le
 * nombre rendu par la base qui compte.
 */
export function voixAffichees(
  demande: Pick<DemandeAffichee, "id" | "voix">,
  carnet: CarnetDemandes,
  maintenant: number,
): number {
  const v = carnet.voix[demande.id];
  return v && maintenant - v.le < PAGE_A_JOUR ? v.n : demande.voix;
}
