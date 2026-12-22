/**
 * Icône de WikiCook (planche logo, proposition 3, validée le 21/12/2026) : « le point devient
 * l'assiette ». Un disque safran, le point de « WikiCook. » vu de près, avec un « w » minuscule
 * en Bricolage Grotesque 700 dessus. L'en-tête du site garde le mot « WikiCook. ».
 *
 * Le « w » est un tracé (glyphe de la police, 1 000 unités par cadratin) : pas de police à charger
 * pour fabriquer les images, et le même dessin partout (icônes de l'appli ; src/app/favicon.ico en est tiré).
 */

// Couleurs de src/styles/tokens.css (une image ne lit pas les variables CSS).
export const ICONE_FOND = "#efede8";
export const ICONE_ENCRE = "#121417";
export const ICONE_SAFRAN = "#e9a21b";

/** Glyphe « w » de Bricolage Grotesque 700 (bornes x 15-848, y 0-525). */
export const TRACE_W =
  "M145 0 15 525H165L239 114H258L346 525H519L610 114H629L701 525H848L717 0H519L437 408H420L342 0Z";

/**
 * Le dessin dans un carré de 100 × 100. `disque` = diamètre du disque en part du côté :
 * 0,8 par défaut ; plus petit pour l'icône « masquable » (zone sûre d'Android).
 */
export function IconeAssiette({ taille, disque = 0.8 }: { taille: number; disque?: number }) {
  const r = disque * 50;
  // Le « w » garde la même proportion par rapport au disque (0,58 du diamètre en largeur, comme sur la planche).
  const echelle = (disque * 100 * 0.58) / 833;
  const largeur = 833 * echelle;
  const hauteur = 525 * echelle;
  const x = 50 - largeur / 2 - 15 * echelle;
  const ligneDeBase = 50 + hauteur / 2;
  return (
    <svg width={taille} height={taille} viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect width="100" height="100" fill={ICONE_FOND} />
      <circle cx="50" cy="50" r={r} fill={ICONE_SAFRAN} />
      <path
        d={TRACE_W}
        fill={ICONE_ENCRE}
        transform={`translate(${x.toFixed(2)} ${ligneDeBase.toFixed(2)}) scale(${echelle.toFixed(5)} -${echelle.toFixed(5)})`}
      />
    </svg>
  );
}
