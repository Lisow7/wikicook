import type { ReactNode } from "react";

/** Icônes de la navigation (planche F12) : même trait partout, toujours accompagnées d'un mot. */
const TRACES = {
  accueil: <path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
  chercher: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-4-4" />
    </>
  ),
  regions: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  lexique: (
    <path d="M5 4h13a1 1 0 0 1 1 1v15H6.5A1.5 1.5 0 0 1 5 18.5zM5 18a2 2 0 0 1 2-2h12M9 8h6" />
  ),
  carnet: <path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6zM6 3v18M10 3v7l2-1.5 2 1.5V3" />,
  panier: <path d="M4 7h16l-1.5 11h-13zM9 7V5h6v2" />,
  marmite: (
    <path d="M4 10h16M6 10v7a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2v-7M2 12h2M20 12h2M9 6V4M13 6V3" />
  ),
  retour: <path d="M15 5l-7 7 7 7" />,
  profil: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
    </>
  ),
  chevron: <path d="m6 9 6 6 6-6" />,
} satisfies Record<string, ReactNode>;

export type NomIcone = keyof typeof TRACES;

export function Icone({ nom, taille = 22 }: { nom: NomIcone; taille?: number }) {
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
      {TRACES[nom]}
    </svg>
  );
}
