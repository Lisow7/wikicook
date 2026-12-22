"use client";

import { useEffect, useState } from "react";

export type Suggestion = {
  genre: "recette" | "ingredient" | "mot" | "remplacement" | "region";
  slug: string;
  titre: string;
  sousTitre: string;
  nomTrouve: string | null;
  total: number;
  href: string;
};

export type EtatSuggestions =
  | { etat: "vide" }
  | { etat: "attente" }
  | { etat: "pret"; liste: Suggestion[] }
  | { etat: "hors-ligne" }
  | { etat: "erreur" };

/**
 * Suggestions pendant la frappe : dès 2 lettres, 150 ms après la dernière touche.
 * Une frappe plus récente annule la requête précédente ; sans réseau, on le dit.
 */
export function useSuggestions(saisie: string, langue: string, genre?: string): EtatSuggestions {
  const q = saisie.trim().slice(0, 100);
  const [reponse, setReponse] = useState<{ pour: string; etat: EtatSuggestions }>({
    pour: "",
    etat: { etat: "vide" },
  });
  const [reseau, setReseau] = useState(0);

  useEffect(() => {
    const revenir = () => setReseau((n) => n + 1);
    window.addEventListener("online", revenir);
    window.addEventListener("offline", revenir);
    return () => {
      window.removeEventListener("online", revenir);
      window.removeEventListener("offline", revenir);
    };
  }, []);

  useEffect(() => {
    if (q.length < 2) return;
    const annulation = new AbortController();
    const minuterie = setTimeout(async () => {
      if (!navigator.onLine) {
        setReponse({ pour: q, etat: { etat: "hors-ligne" } });
        return;
      }
      const params = new URLSearchParams({ q, langue });
      if (genre) params.set("genre", genre);
      try {
        const r = await fetch(`/api/recherche?${params}`, { signal: annulation.signal });
        if (!r.ok) throw new Error(String(r.status));
        setReponse({ pour: q, etat: { etat: "pret", liste: (await r.json()) as Suggestion[] } });
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        setReponse({ pour: q, etat: { etat: navigator.onLine ? "erreur" : "hors-ligne" } });
      }
    }, 150);
    return () => {
      clearTimeout(minuterie);
      annulation.abort();
    };
  }, [q, langue, genre, reseau]);

  if (q.length < 2) return { etat: "vide" };
  if (reponse.pour === q) return reponse.etat;
  // Pendant l'attente, on garde la liste précédente plutôt que de la faire clignoter.
  return reponse.etat.etat === "pret" ? reponse.etat : { etat: "attente" };
}
