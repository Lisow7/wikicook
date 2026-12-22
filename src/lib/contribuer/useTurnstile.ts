"use client";

import { useCallback, useEffect, useRef } from "react";

/**
 * Anti-robot Cloudflare Turnstile côté navigateur (signaler, noter sans compte). Le script n'est
 * chargé que lorsque le formulaire en a besoin ; le jeton est vérifié par le serveur.
 */
declare global {
  interface Window {
    turnstile?: {
      render: (el: HTMLElement, options: Record<string, unknown>) => string;
      execute: (id: string) => void;
      reset: (id: string) => void;
      remove: (id: string) => void;
    };
  }
}

function chargerTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  const deja = document.querySelector<HTMLScriptElement>("script[data-turnstile]");
  return new Promise((resolve, reject) => {
    const script = deja ?? document.createElement("script");
    script.addEventListener("load", () => resolve());
    script.addEventListener("error", () => reject(new Error("turnstile")));
    if (!deja) {
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.dataset.turnstile = "";
      document.head.append(script);
    }
  });
}

type Options = {
  /**
   * La vérification ne démarre qu'à l'envoi du formulaire (connexion par e-mail) : c'est une
   * étape après le clic, pas une case affichée d'avance. Prévenu quand Cloudflare demande à la
   * personne d'agir (case à cocher), pour l'afficher comme une étape.
   */
  surDemande?: { interaction: (visible: boolean) => void };
};

/** Widget Turnstile : invisible sauf si Cloudflare demande une interaction. */
export function useTurnstile(
  actif: boolean,
  cleSite: string,
  langue: string,
  options: Options = {},
) {
  const zone = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const jeton = useRef("");
  const interactionVisible = useRef(false);
  const surDemande = useRef(options.surDemande);
  useEffect(() => {
    surDemande.current = options.surDemande;
  });
  const aLaDemande = options.surDemande !== undefined;

  useEffect(() => {
    if (!actif) return;
    let annule = false;
    chargerTurnstile()
      .then(() => {
        if (annule || !zone.current || !window.turnstile) return;
        widget.current = window.turnstile.render(zone.current, {
          sitekey: cleSite,
          language: langue,
          appearance: "interaction-only",
          ...(aLaDemande && {
            execution: "execute",
            "before-interactive-callback": () => {
              interactionVisible.current = true;
              surDemande.current?.interaction(true);
            },
            "after-interactive-callback": () => {
              interactionVisible.current = false;
              surDemande.current?.interaction(false);
            },
          }),
          callback: (t: string) => {
            jeton.current = t;
          },
          "expired-callback": () => {
            jeton.current = "";
          },
        });
      })
      .catch(() => undefined);
    return () => {
      annule = true;
      if (widget.current && window.turnstile) window.turnstile.remove(widget.current);
      widget.current = null;
      jeton.current = "";
    };
  }, [actif, cleSite, langue, aLaDemande]);

  /**
   * Le jeton, attendu quelques secondes au plus ; vide si Cloudflare ne répond pas. Si Cloudflare
   * demande à la personne de cocher la case, on lui laisse 2 minutes.
   */
  const obtenir = useCallback(async (): Promise<string> => {
    if (aLaDemande) {
      // Le script peut encore se charger : on attend le widget avant de lancer la vérification.
      for (let i = 0; i < 40 && !widget.current; i += 1) {
        await new Promise((r) => setTimeout(r, 200));
      }
      if (widget.current && window.turnstile && !jeton.current) {
        try {
          window.turnstile.execute(widget.current);
        } catch {
          // Déjà lancée : on attend simplement son jeton.
        }
      }
    }
    for (let i = 0; !jeton.current; i += 1) {
      if (i >= (interactionVisible.current ? 600 : 40)) break;
      await new Promise((r) => setTimeout(r, 200));
    }
    return jeton.current;
  }, [aLaDemande]);

  /** Un jeton ne sert qu'une fois : on en redemande un après chaque envoi. */
  const renouveler = useCallback(() => {
    jeton.current = "";
    if (interactionVisible.current) {
      interactionVisible.current = false;
      surDemande.current?.interaction(false);
    }
    if (widget.current && window.turnstile) window.turnstile.reset(widget.current);
  }, []);

  return { zone, obtenir, renouveler };
}
