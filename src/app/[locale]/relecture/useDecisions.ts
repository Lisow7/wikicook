import { useCallback, useEffect, useRef, useState } from "react";

/** Le temps pour changer d'avis, en secondes (planche « À faire »). */
export const DELAI = 10;

export interface Decision {
  /** La ligne concernée : cachée dès la décision, rendue si elle est annulée ou refusée. */
  id: string;
  texte: string;
  envoyer: (survit: boolean) => Promise<{ statut: number }>;
}

export interface Echec {
  decision: Decision;
  statut: number;
}

/**
 * Une décision part au bout de 10 secondes, pour que personne ne reçoive un message annulé juste
 * après. Elle part tout de suite si une autre la suit, si la page se ferme ou passe à l'arrière-plan :
 * une décision n'est jamais perdue. `relire` rend vrai quand la liste à jour est affichée.
 */
export function useDecisions(relire: () => Promise<boolean>) {
  const [enCours, setEnCours] = useState<Decision | null>(null);
  const [reste, setReste] = useState(DELAI);
  const [echec, setEchec] = useState<Echec | null>(null);
  const [caches, setCaches] = useState<ReadonlySet<string>>(new Set());
  const attente = useRef<Decision | null>(null);
  const tenu = useRef(false);
  const lecture = useRef(relire);

  useEffect(() => {
    lecture.current = relire;
  });

  const montrer = useCallback((id: string) => {
    setCaches((c) => new Set([...c].filter((x) => x !== id)));
  }, []);

  const expedier = useCallback(
    async (d: Decision, survit: boolean) => {
      const { statut } = await d.envoyer(survit);
      if (statut === 200) {
        // Tant que la liste n'est pas relue, la ligne réglée reste cachée.
        if (await lecture.current()) montrer(d.id);
        return;
      }
      if (statut === 404 || statut === 409) await lecture.current();
      montrer(d.id);
      setEchec({ decision: d, statut });
    },
    [montrer],
  );

  const partir = useCallback(
    (survit = false) => {
      const d = attente.current;
      if (!d) return;
      attente.current = null;
      setEnCours(null);
      void expedier(d, survit);
    },
    [expedier],
  );

  const decider = useCallback(
    (d: Decision) => {
      partir();
      setEchec(null);
      setCaches((c) => new Set(c).add(d.id));
      setReste(DELAI);
      tenu.current = false;
      attente.current = d;
      setEnCours(d);
    },
    [partir],
  );

  const annuler = useCallback(() => {
    const d = attente.current;
    if (!d) return;
    attente.current = null;
    setEnCours(null);
    montrer(d.id);
  }, [montrer]);

  const reessayer = useCallback(() => {
    if (!echec) return;
    setEchec(null);
    setCaches((c) => new Set(c).add(echec.decision.id));
    void expedier(echec.decision, false);
  }, [echec, expedier]);

  useEffect(() => {
    if (!enCours) return;
    let n = DELAI;
    const minuteur = setInterval(() => {
      if (tenu.current) return;
      n -= 1;
      if (n > 0) return setReste(n);
      clearInterval(minuteur);
      partir();
    }, 1000);
    return () => clearInterval(minuteur);
  }, [enCours, partir]);

  useEffect(() => {
    const fermer = () => partir(true);
    const cacher = () => document.visibilityState === "hidden" && partir(true);
    window.addEventListener("pagehide", fermer);
    document.addEventListener("visibilitychange", cacher);
    return () => {
      window.removeEventListener("pagehide", fermer);
      document.removeEventListener("visibilitychange", cacher);
      // Autre page du site : la décision part aussi.
      partir(true);
    };
  }, [partir]);

  return {
    caches,
    enCours,
    reste,
    echec,
    decider,
    annuler,
    reessayer,
    fermerEchec: useCallback(() => setEchec(null), []),
    tenir: useCallback((oui: boolean) => {
      tenu.current = oui;
    }, []),
  };
}

export type Decisions = ReturnType<typeof useDecisions>;
