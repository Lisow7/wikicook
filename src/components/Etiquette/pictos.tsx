import type { ReactNode } from "react";
import type { Allergene } from "@/lib/domain/etiquettes";

/**
 * Dessins des étiquettes (planche F16) : un par allergène, toujours à côté du mot. À n'utiliser que
 * dans des composants serveur : les pages les reçoivent en HTML, sans JavaScript.
 */
const ALLERGENES = {
  gluten: (
    <path d="M12 21V8M12 8c-2-1.5-2-4 0-5.5 2 1.5 2 4 0 5.5zM12 13c-3 0-4.5-1.5-4.5-4 3 0 4.5 1.5 4.5 4zM12 13c3 0 4.5-1.5 4.5-4-3 0-4.5 1.5-4.5 4zM12 18c-3 0-4.5-1.5-4.5-4 3 0 4.5 1.5 4.5 4zM12 18c3 0 4.5-1.5 4.5-4-3 0-4.5 1.5-4.5 4z" />
  ),
  crustaces: (
    <path d="M18 6c-7-2-13 2-13 8 0 3 2 5 5 5h2M18 6l3-2M18 6l3 1M9 8l2 4M6.5 11.5l4 2M12 19l3-2M12 19l3 2M14 7c1 3 0 5-3 6" />
  ),
  oeufs: <path d="M12 3c-3.5 0-6.5 6-6.5 10.5a6.5 6.5 0 0 0 13 0C18.5 9 15.5 3 12 3z" />,
  poissons: <path d="M3 12c3-5 10-6 14-1l4-3v8l-4-3c-4 5-11 4-14-1zM7.5 11h.01" />,
  arachides: (
    <path d="M9 3c-3 0-5 2-5 4.5S6 11 6.5 13c.5 1.5-.5 2.5.5 5 1 2.5 4 3.5 7 2.5s4.5-4 3.5-6.5-3.5-2.5-4.5-4.5c-.8-1.5.5-6.5-4-6.5zM8 7h.01M11 15h.01M14 17h.01" />
  ),
  soja: <path d="M4 18C4 10 10 4 19 4c1 8-6 15-15 14zM9 14h.01M12.5 11h.01M15.5 8h.01" />,
  lait: <path d="M9 3h6M9.5 3v4L7 11v10h10V11l-2.5-4V3M7 14h10" />,
  "fruits-a-coque": <path d="M5 10c0-3 3-5 7-5s7 2 7 5zM6 10c0 6 3 9 6 11 3-2 6-5 6-11M12 5V3" />,
  celeri: (
    <path d="M10 21V10M14 21V10M10 21h4M10 10C7 10 6 8 6 5c3 0 4 2 4 5zM14 10c3 0 4-2 4-5-3 0-4 2-4 5zM12 9V3" />
  ),
  moutarde: <path d="M7 8h10v11a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2zM8 8V5h8v3M7 13h10" />,
  sesame: (
    <path d="M7 5c2 1.5 2 4 0 5-2-1-2-3.5 0-5zM16 4c2 1.5 2 4 0 5-2-1-2-3.5 0-5zM12 11c2 1.5 2 4 0 5-2-1-2-3.5 0-5zM6 15c2 1.5 2 4 0 5-2-1-2-3.5 0-5zM18 14c2 1.5 2 4 0 5-2-1-2-3.5 0-5z" />
  ),
  sulfites: <path d="M8 3h8l-1 7a3 3 0 0 1-6 0zM12 13v7M8.5 20h7M8.5 7h7" />,
  lupin: (
    <path d="M12 21v-9M12 3v2M10 6h4M9 9h6M9.5 12h5M12 21c-3 0-5-1-6-4 3 0 5 1 6 4zM12 21c3 0 5-1 6-4-3 0-5 1-6 4z" />
  ),
  mollusques: (
    <path d="M12 20C6 17 3 13 4 9c1-3 4-5 8-5s7 2 8 5c1 4-2 8-8 11zM12 20V4M12 20 7 5.5M12 20l5-14.5" />
  ),
} satisfies Record<Allergene, ReactNode>;

const AUTRES = {
  horloge: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  feuille: <path d="M5 19C5 10 10 5 20 4c0 10-5 15-13 14M5 21c1-5 4-8 9-10" />,
  bouteille: <path d="M10 2h4v5l2 4v10a1 1 0 0 1-1 1H9a1 1 0 0 1-1-1V11l2-4zM8 14h8" />,
  froid: <path d="M7 3h10v18H7zM7 10h10M10 6v1.5M10 13v3" />,
  gel: <path d="M12 3v18M4.5 7.5l15 9M19.5 7.5l-15 9" />,
  piment: <path d="M16 7c0 8-5 13-12 13 5-2 7-6 7-11 0-2 1-3 2.5-3S16 6 16 7zM14 6c0-2 1-3 3-3" />,
  coche: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  alerte: <path d="M12 3 2 20h20L12 3zM12 10v4M12 17h.01" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  remplacer: <path d="M4 8h15l-4-4M20 16H5l4 4" />,
  soleil: (
    <>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4" />
    </>
  ),
} satisfies Record<string, ReactNode>;

const TRACES = { ...ALLERGENES, ...AUTRES };
export type NomPicto = keyof typeof TRACES;

export function Picto({ nom, taille = 19 }: { nom: NomPicto; taille?: number }) {
  return (
    <svg
      aria-hidden="true"
      width={taille}
      height={taille}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {TRACES[nom]}
    </svg>
  );
}
