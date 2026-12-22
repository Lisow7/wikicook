"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { effacerRecents, lireRecents } from "@/lib/appareil/recents";
import styles from "./Recherche.module.css";

/** Recherches récentes, lues sur l'appareil après l'affichage (planche J3, A1). */
export function Recents({ action }: { action: string }) {
  const t = useTranslations("Recherche");
  const [recents, setRecents] = useState<string[]>([]);

  useEffect(() => {
    let actif = true;
    void lireRecents().then((r) => actif && setRecents(r));
    return () => {
      actif = false;
    };
  }, []);

  if (!recents.length) return null;
  return (
    <section aria-labelledby="recents">
      <h2 id="recents" className={styles.groupe}>
        {t("recents")}
        <button
          type="button"
          className={styles.lienDiscret}
          onClick={() => void effacerRecents().then(() => setRecents([]))}
        >
          {t("effacerRecents")}
        </button>
      </h2>
      <ul className={styles.listePuces}>
        {recents.map((r) => (
          <li key={r}>
            <a href={`${action}?q=${encodeURIComponent(r)}`}>{r}</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
