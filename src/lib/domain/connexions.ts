/**
 * Les façons de se connecter à un compte (planche « Mon compte »). Supabase les appelle des
 * « identités » : une par fournisseur, chacune avec son adresse e-mail.
 */
export type Identite = {
  id: string;
  fournisseur: string;
  email: string | null;
  verifiee: boolean;
  ajouteeLe: string;
};

/** La dernière identité ne se retire pas : le compte n'aurait plus de porte d'entrée. */
export const retirable = (identites: readonly Identite[], id: string): boolean =>
  identites.length >= 2 && identites.some((i) => i.id === id);

/**
 * L'adresse du compte une fois une connexion retirée. Elle reste la même si une autre connexion la
 * porte ; sinon Supabase prend celle d'une connexion restante (vérifiée d'abord, la plus ancienne
 * ensuite). On l'annonce avant, car c'est à elle que partiront les codes de connexion.
 */
export function adresseApresRetrait(
  identites: readonly Identite[],
  adresse: string | null,
  id: string,
): string | null {
  const restantes = identites.filter((i) => i.id !== id);
  if (restantes.some((i) => i.email === adresse)) return adresse;
  const avecAdresse = restantes.filter((i) => i.email);
  avecAdresse.sort(
    (a, b) => Number(b.verifiee) - Number(a.verifiee) || a.ajouteeLe.localeCompare(b.ajouteeLe),
  );
  return avecAdresse[0]?.email ?? adresse;
}
