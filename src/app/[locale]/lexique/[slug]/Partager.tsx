"use client";

import { useEffect, useState } from "react";
import { partagerPage } from "@/lib/appareil/partager";
import styles from "./Partager.module.css";

/** « Partager », dans l'en-tête du téléphone puis à côté du titre. Les textes viennent du serveur. */
export function Partager({
  titre,
  textes,
}: {
  titre: string;
  textes: { partager: string; copie: string; impossible: string };
}) {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!message) return;
    const minuterie = setTimeout(() => setMessage(null), 4000);
    return () => clearTimeout(minuterie);
  }, [message]);

  return (
    <>
      <button
        type="button"
        className={styles.bouton}
        aria-label={textes.partager}
        onClick={() => void partagerPage(titre).then((r) => setMessage(r && textes[r]))}
      >
        <svg
          aria-hidden="true"
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M12 15V3M8 7l4-4 4 4M5 12v8h14v-8" />
        </svg>
      </button>
      <div role="status" className={styles.message}>
        {message && <p>{message}</p>}
      </div>
    </>
  );
}
