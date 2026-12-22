"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Bouton } from "@/components";
import styles from "./page.module.css";

/**
 * Partager (CA1.9) : partage natif du téléphone, sinon copie du lien.
 * Imprimer (CA1.8) : la feuille de style d'impression ouvre toutes les parties repliées.
 */
export function ActionsFiche({ titre }: { titre: string }) {
  const t = useTranslations("Recette");
  const [message, setMessage] = useState("");

  useEffect(() => {
    // Les <details> fermés ne s'impriment pas : on les ouvre juste avant l'impression.
    const ouvrir = () => document.querySelectorAll("details").forEach((d) => (d.open = true));
    window.addEventListener("beforeprint", ouvrir);
    return () => window.removeEventListener("beforeprint", ouvrir);
  }, []);

  async function partager() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: titre, url });
        return;
      } catch (e) {
        // Partage annulé par la personne : rien à signaler.
        if ((e as Error).name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMessage(t("lienCopie"));
    } catch {
      setMessage(t("partageImpossible"));
    }
  }

  return (
    <div className={styles.actions} role="group" aria-label={t("actions")}>
      <Bouton onClick={() => void partager()}>{t("partager")}</Bouton>
      <Bouton onClick={() => window.print()}>{t("imprimer")}</Bouton>
      <p className={styles.messageAction} aria-live="polite">
        {message}
      </p>
    </div>
  );
}
