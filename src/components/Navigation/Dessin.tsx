import type { ReactNode } from "react";

/** Le trait commun de toutes les icônes. Seul, il ne charge pas la liste des tracés (`Icone`). */
export function Dessin({ taille = 22, children }: { taille?: number; children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}
