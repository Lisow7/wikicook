import styles from "./Panne.module.css";

/** Le dessin des pages de panne : une poêle qui fume. Décoratif. */
export function Poele() {
  return (
    <svg className={styles.poele} viewBox="0 0 320 210" aria-hidden="true">
      <g className={styles.fumee}>
        <path d="M92 92c-14-16 12-24 0-42s10-22 4-36" />
        <path d="M130 86c-16-18 14-28 0-48s10-20 4-30" />
        <path d="M168 92c-14-16 12-24 0-42s10-22 4-36" />
      </g>
      <path d="M226 128l78-20a9 9 0 0 1 5 17l-79 23z" fill="var(--safran)" />
      <path d="M20 118h216c0 46-24 66-58 66H78c-34 0-58-20-58-66z" fill="var(--fonte)" />
      <ellipse cx="128" cy="118" rx="108" ry="22" fill="var(--fonte-bord)" />
      <ellipse cx="128" cy="119" rx="92" ry="16" fill="var(--fonte)" />
      <path
        d="M62 118c4-12 32-17 66-17s64 6 67 16c2 9-30 14-68 14s-68-4-65-13z"
        fill="var(--safran)"
      />
      <path
        d="M84 116c10-9 30-6 42-10s34 0 44 7-8 13-28 12-20 3-36 1-28-4-22-10z"
        fill="var(--brule)"
      />
      <path d="M104 115c8-5 20-2 28-4s20 2 22 5-10 6-22 5-32 0-28-6z" fill="var(--charbon)" />
      <rect x="20" y="194" width="216" height="5" rx="2.5" fill="var(--filet)" />
    </svg>
  );
}
