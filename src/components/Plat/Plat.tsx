/**
 * Le dessin d'un plat vu de dessus (planche « L'accueil passe à table »), à côté de son nom : muet
 * pour les lecteurs d'écran. Une recette sans dessin montre l'assiette vide (next.config.ts).
 * Images faites par `npm run dessins` ; `petit` suffit jusqu'à 170 px de côté.
 */
export function Plat({
  slug,
  petit,
  premier,
  className,
}: {
  slug: string;
  petit?: boolean;
  /** Visible dès l'arrivée sur la page : chargé tout de suite, avant le reste. */
  premier?: boolean;
  className?: string;
}) {
  const cote = petit ? 320 : 520;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- déjà à la bonne taille, sans service d'images.
    <img
      src={adresseDuPlat(slug, petit)}
      alt=""
      width={cote}
      height={cote}
      loading={premier ? "eager" : "lazy"}
      fetchPriority={premier ? "high" : undefined}
      decoding="async"
      draggable={false}
      className={className}
    />
  );
}

export const adresseDuPlat = (slug: string, petit?: boolean) =>
  `/dessins/${slug}${petit ? "-petit" : ""}.webp`;
