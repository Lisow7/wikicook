import { getPathname } from "@/i18n/navigation";

/**
 * Ajouter Google ou Discord à son compte : retour sur la page « Se connecter avec », avec ce qui s'est
 * passé dans l'adresse (`#ajoutee`, `#deja-prise`, `#echec`). Rien n'y dit à qui est l'autre compte.
 */
export type SuiteAjout = "ajoutee" | "deja-prise" | "echec";

/** Supabase : cette connexion ouvre déjà ce compte ou un autre. */
export const DEJA_PRISE = "identity_already_exists";

export function pageConnexions(langue: "fr" | "en", suite: SuiteAjout): string {
  return `${getPathname({ locale: langue, href: "/compte/connexions" })}#${suite}`;
}
