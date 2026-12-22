/**
 * Redirection de l'adresse technique Vercel vers le domaine public.
 *
 * Tant que wikicook.fr n'est pas branché, la redirection reste coupée : sinon le site
 * pointerait vers une adresse qui ne répond pas. Elle s'allume avec la variable
 * `DOMAINE_ACTIF=oui` (Vercel, Production), une fois le DNS vérifié.
 * Les aperçus (`…-git-….vercel.app`) ne sont jamais redirigés : seul l'hôte exact est visé.
 */
export const HOTE_TECHNIQUE = "wikicook-cnzi.vercel.app";
export const DOMAINE = "https://wikicook.fr";

type Redirection = {
  source: string;
  has: { type: "host"; value: string }[];
  destination: string;
  permanent: boolean;
};

export function redirectionsDomaine(env: Record<string, string | undefined>): Redirection[] {
  if (env.DOMAINE_ACTIF !== "oui") return [];
  return [
    {
      source: "/:chemin*",
      has: [{ type: "host", value: HOTE_TECHNIQUE }],
      destination: `${DOMAINE}/:chemin*`,
      permanent: true,
    },
  ];
}
