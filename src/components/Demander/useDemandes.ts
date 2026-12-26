"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTurnstile } from "@/lib/contribuer/useTurnstile";
import { CARNET_VIDE, lireCarnetDemandes, type CarnetDemandes } from "@/lib/domain/demandes";

const CLE = "wk-ardoise";

export type Raison =
  "trop" | "robot" | "format" | "introuvable" | "pause" | "suspendu" | "indisponible" | "horsLigne";
type Reponse<R> = { ok: true; corps: R } | { ok: false; raison: Raison };

const RAISONS: readonly string[] = ["trop", "robot", "format", "introuvable", "pause", "suspendu"];

/** Ce qu'une demande est devenue : `published`, la recette est déjà sur le site. */
export interface Demandee {
  id: string | null;
  statut: "pending" | "listed" | "writing" | "published";
  voix: number;
}

/**
 * Demander une recette et voter, sans compte. L'appareil retient ses voix (la page, elle, est la
 * même pour tous) et la demande écrite sans réseau. L'anti-robot n'est chargé que si le serveur ne
 * connaît pas encore la personne. `zone` : l'élément où il s'affiche s'il pose une question.
 */
export function useDemandes(cleSite: string, langue: "fr" | "en") {
  const [carnet, setCarnet] = useState<CarnetDemandes>(CARNET_VIDE);
  /** L'heure de lecture ; 0 tant que l'appareil n'est pas lu (page construite à l'avance). */
  const [maintenant, setMaintenant] = useState(0);
  const [inconnu, setInconnu] = useState(false);
  const { zone, obtenir, renouveler } = useTurnstile(inconnu, cleSite, langue);
  const dernier = useRef(CARNET_VIDE);

  useEffect(() => {
    let lu = CARNET_VIDE;
    try {
      lu = lireCarnetDemandes(localStorage.getItem(CLE));
    } catch {
      // Stockage interdit : on vote quand même, sans s'en souvenir.
    }
    dernier.current = lu;
    /* eslint-disable react-hooks/set-state-in-effect -- lecture de l'appareil */
    setCarnet(lu);
    setMaintenant(Date.now());
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  const garder = useCallback((modifier: (c: CarnetDemandes) => CarnetDemandes) => {
    const c = modifier(dernier.current);
    dernier.current = c;
    setCarnet(c);
    setMaintenant(Date.now());
    try {
      localStorage.setItem(CLE, JSON.stringify(c));
    } catch {
      // Stockage plein ou interdit.
    }
  }, []);

  const poster = useCallback(
    async <R>(route: string, corps: object): Promise<Reponse<R>> => {
      const essayer = async (jeton: string): Promise<Reponse<R>> => {
        try {
          const r = await fetch(route, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            credentials: "same-origin",
            body: JSON.stringify({ ...corps, jeton }),
          });
          const lu = (await r.json().catch(() => ({}))) as R & { erreur?: string };
          if (r.ok) return { ok: true, corps: lu };
          const raison = RAISONS.includes(lu.erreur ?? "") ? (lu.erreur as Raison) : "indisponible";
          return { ok: false, raison };
        } catch {
          return { ok: false, raison: navigator.onLine ? "indisponible" : "horsLigne" };
        }
      };
      if (!navigator.onLine) return { ok: false, raison: "horsLigne" };
      const premier = await essayer("");
      if (premier.ok || premier.raison !== "robot") return premier;
      setInconnu(true);
      const jeton = await obtenir();
      if (!jeton) return premier;
      const second = await essayer(jeton);
      renouveler();
      return second;
    },
    [obtenir, renouveler],
  );

  const noterVoix = useCallback(
    (id: string, moi: boolean, n: number) =>
      garder((c) => ({ ...c, voix: { ...c.voix, [id]: { moi, n, le: Date.now() } } })),
    [garder],
  );

  /** Donne ou retire sa voix. Montré tout de suite, repris si l'envoi échoue. */
  const voter = useCallback(
    async (id: string, oui: boolean, affichees: number): Promise<Raison | null> => {
      noterVoix(id, oui, Math.max(affichees + (oui ? 1 : -1), 0));
      const r = await poster<{ voix: number }>("/api/demandes/voix", { id, oui });
      noterVoix(id, r.ok ? oui : !oui, r.ok ? r.corps.voix : affichees);
      return r.ok ? null : r.raison;
    },
    [noterVoix, poster],
  );

  /** Sans réseau, la demande est gardée ici et part au retour de la connexion. */
  const demander = useCallback(
    async (nom: string, pays: string, site = ""): Promise<Reponse<Demandee>> => {
      const r = await poster<Demandee>("/api/demandes", { nom, pays, langue, site });
      if (r.ok || r.raison === "format") garder((c) => ({ ...c, attente: null }));
      else if (r.raison === "horsLigne") garder((c) => ({ ...c, attente: { nom, pays } }));
      if (r.ok && r.corps.id) noterVoix(r.corps.id, true, r.corps.voix);
      return r;
    },
    [garder, langue, noterVoix, poster],
  );

  return { carnet, maintenant, zone, voter, demander };
}
