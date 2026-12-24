"use client";

import { useTranslations } from "next-intl";
import { comparerTextes, difference, type Difference } from "@/lib/domain/differences";
import type { Changement, Morceau } from "@/lib/domain/edition";
import r from "./a-faire.module.css";

function Mots({ morceaux }: { morceaux: Morceau[] }) {
  return morceaux.map((m, i) =>
    m.genre === "=" ? <span key={i}>{m.texte}</span> : <mark key={i}>{m.texte}</mark>,
  );
}

/** Deux côtés face à face, les mots qui diffèrent marqués. Un côté vide ne s'écrit pas. */
function Cotes({ d, noms }: { d: Difference; noms: [string, string] }) {
  return (
    <dl className={r.diff}>
      {d.avant.length > 0 ? (
        <div>
          <dt>{noms[0]}</dt>
          <dd>
            <Mots morceaux={d.avant} />
          </dd>
        </div>
      ) : null}
      {d.apres.length > 0 ? (
        <div>
          <dt>{noms[1]}</dt>
          <dd>
            <Mots morceaux={d.apres} />
          </dd>
        </div>
      ) : null}
    </dl>
  );
}

export function DeuxTextes({
  avant,
  apres,
  noms,
}: {
  avant: string;
  apres: string;
  noms: [string, string];
}) {
  return <Cotes d={comparerTextes(avant, apres)} noms={noms} />;
}

/** L'endroit d'un changement : « Étape 1.3 », « Infos : cuisson ». */
export function useLibelle() {
  const tm = useTranslations("Modifier");
  return (c: Changement) => {
    const [, a, b] = c.cle.split(":");
    if (c.genre === "info") return `${tm("elements.info")}\u202f: ${tm(`champs.${a}`)}`;
    if (c.genre === "etape") return `${tm("elements.etape")} ${a}.${b}`;
    if (c.genre === "temps") return tm("temps", { numero: a ?? "" });
    if (c.genre === "ingredient")
      return `${tm("elements.ingredient")} · ${(a ?? "").replace(/-/g, " ")}`;
    return tm(`elements.${c.genre}`);
  };
}

/** Une valeur codée de la fiche, dans la langue de la page (« facile », prix de 1 à 3). */
export function useNommer() {
  const tm = useTranslations("Modifier");
  return (cle: string, valeur: string) =>
    cle === "info:niveau"
      ? tm(`niveaux.${valeur}`)
      : cle === "info:prix"
        ? tm(`prix.${valeur}`)
        : valeur;
}

/** Les changements d'une fiche, l'un sous l'autre. */
export function Changements({
  langue,
  liste,
  noms,
}: {
  langue: "fr" | "en";
  liste: Changement[];
  /** Les deux côtés : « Avant » et « Après » par défaut. */
  noms?: [string, string];
}) {
  const t = useTranslations("Decider");
  const libelle = useLibelle();
  const nommer = useNommer();
  return (
    <ul className={r.changements}>
      {liste.map((c) => {
        const d = difference(c, langue, nommer);
        const seul = d.avant.length === 0 || d.apres.length === 0;
        return (
          <li key={c.cle}>
            <p className={r.meta}>{libelle(c)}</p>
            <Cotes
              d={d}
              noms={seul ? [t("retire"), t("ajoute")] : (noms ?? [t("avant"), t("apres")])}
            />
          </li>
        );
      })}
    </ul>
  );
}
