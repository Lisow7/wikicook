"use client";

import {
  useEffect,
  useRef,
  useState,
  type ComponentType,
  type FormEvent,
  type KeyboardEvent as ToucheReact,
} from "react";
import { raccourcisActifs } from "@/lib/appareil/raccourcis";

type Panneau = ComponentType<{ saisie: string; action: string; classe?: string }>;

const ecrit = (e: EventTarget | null) =>
  e instanceof HTMLElement && (e.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.tagName));

/**
 * Le champ de recherche unique (CA4.1), sur sa page (planche J3) et dans la barre des grands
 * écrans (planche F12, A3 et A5). Un simple formulaire tant qu'on n'y touche pas : les suggestions
 * ne se chargent qu'au premier passage dans le champ (budget JS de la fiche).
 * « / » place le curseur ici ; flèches pour choisir, Entrée pour ouvrir, Échap pour fermer.
 */
export function ChampRecherche({
  action,
  valeurInitiale,
  autoFocus,
  libelle,
  indication,
  effacer,
  classes,
}: {
  action: string;
  valeurInitiale: string;
  autoFocus: boolean;
  libelle: string;
  indication: string;
  effacer: string;
  classes: { zone?: string; champ?: string; effacer?: string; panneau?: string };
}) {
  const [saisie, setSaisie] = useState(valeurInitiale);
  const [ouverte, setOuverte] = useState(false);
  const [Panneau, setPanneau] = useState<Panneau | null>(null);
  const zone = useRef<HTMLDivElement>(null);
  const champ = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey || ecrit(e.target)) return;
      // Champ masqué (téléphone, tablette) ou raccourcis coupés dans les réglages : rien.
      if (!champ.current?.offsetParent || !raccourcisActifs()) return;
      e.preventDefault();
      champ.current.focus();
      champ.current.select();
    };
    window.addEventListener("keydown", touche);
    return () => window.removeEventListener("keydown", touche);
  }, []);

  function charger() {
    if (!Panneau) {
      void import("./Suggestions").then((m) => setPanneau(() => m.Suggestions));
    }
  }

  async function envoyer(e: FormEvent<HTMLFormElement>) {
    const formulaire = e.currentTarget;
    e.preventDefault();
    if (saisie.trim().length < 2) return;
    const { retenirRecent } = await import("@/lib/appareil/recents");
    await retenirRecent(saisie);
    formulaire.submit();
  }

  function clavier(e: ToucheReact) {
    if (e.key === "Escape" && ouverte) {
      e.preventDefault();
      champ.current?.focus();
      setOuverte(false);
    }
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    if (e.key === "ArrowDown") setOuverte(true);
    const liens = [...(zone.current?.querySelectorAll<HTMLElement>("a") ?? [])];
    if (!liens.length) return;
    e.preventDefault();
    const ici = liens.indexOf(document.activeElement as HTMLElement);
    const suivant = ici + (e.key === "ArrowDown" ? 1 : -1);
    (suivant < 0 ? champ.current : liens[Math.min(suivant, liens.length - 1)])?.focus();
  }

  return (
    <div
      ref={zone}
      className={classes.zone}
      onKeyDown={clavier}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOuverte(false);
      }}
    >
      <form
        role="search"
        className={classes.champ}
        action={action}
        method="get"
        onSubmit={(e) => void envoyer(e)}
      >
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-4-4" />
        </svg>
        <input
          ref={champ}
          name="q"
          type="search"
          aria-label={libelle}
          value={saisie}
          onFocus={charger}
          onChange={(e) => {
            charger();
            setSaisie(e.target.value);
            setOuverte(true);
          }}
          placeholder={indication}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
          maxLength={100}
          autoFocus={autoFocus}
        />
        {saisie ? (
          <button
            type="button"
            className={classes.effacer}
            aria-label={effacer}
            onClick={() => {
              setSaisie("");
              setOuverte(false);
              champ.current?.focus();
            }}
          >
            ×
          </button>
        ) : (
          <kbd aria-hidden="true">/</kbd>
        )}
      </form>
      {Panneau && ouverte && <Panneau saisie={saisie} action={action} classe={classes.panneau} />}
    </div>
  );
}
