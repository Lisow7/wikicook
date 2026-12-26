import type { ReactNode } from "react";
import { Dessin } from "./Dessin";

/** Icônes de la navigation et du carnet (planche F12) : même trait, toujours avec un mot. */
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
  carte: (
    <path d="M7 3h10a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM9.5 8h5M9.5 12h5M9.5 16h3" />
  ),
  panier: <path d="M4 7h16l-1.5 11h-13zM9 7V5h6v2" />,
  semaine: <path d="M4 6h16v14H4zM4 11h16M8 3v5M16 3v5" />,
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
  croix: <path d="M6 6l12 12M18 6L6 18" />,
  chevron: <path d="m6 9 6 6 6-6" />,
  crayon: <path d="M4 20h4L19 9l-4-4L4 16z" />,
  reglages: (
    <>
      <path d="M4 7h10M18 7h2M4 17h4M12 17h8" />
      <circle cx="16" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NomIcone = keyof typeof TRACES;

export function Icone({ nom, taille }: { nom: NomIcone; taille?: number }) {
  return <Dessin taille={taille}>{TRACES[nom]}</Dessin>;
}
