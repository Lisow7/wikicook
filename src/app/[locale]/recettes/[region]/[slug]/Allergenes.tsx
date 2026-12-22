import { getTranslations } from "next-intl/server";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import { Picto } from "@/components/Etiquette/pictos";
import { ALLERGENES } from "@/lib/contenu/lexique";
import { entreeDe, type Fiche } from "@/lib/contenu/schema";
import { entreeParSlug } from "@/lib/data/lexique";
import {
  attentionDe,
  bilanEtiquettes,
  notePour,
  remplacementSans,
  type AllergeneFiche,
  type Attention,
  type Bilan,
} from "@/lib/domain/etiquettes";
import { Etiquettes, type GroupeEtiquettes } from "./Etiquettes";
import styles from "./Etiquettes.module.css";

const PICTO_ATTENTION = { oeuf: "oeufs", riz: "froid", piment: "piment", cuire: "alerte" } as const;

/** Allergènes et régime d'une fiche, calculés depuis ses ingrédients. */
export function bilanDe(fiche: Fiche): Bilan {
  return bilanEtiquettes(
    fiche.ingredients.flatMap((g) => g.liste.map((i) => ({ id: i.id, entree: entreeDe(i) }))),
    entreeParSlug,
    ALLERGENES,
  );
}

/** « Contient », « Traces possibles » et « Attention en cuisine » (planche F16, B1 et D5). */
export async function Allergenes({ fiche, bilan }: { fiche: Fiche; bilan: Bilan }) {
  const t = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  const ingredients = new Map(fiche.ingredients.flatMap((g) => g.liste.map((i) => [i.id, i])));
  const noms = (ids: string[]) => [...new Set(ids.map((id) => ingredients.get(id)?.nom ?? id))];

  function expliquer({ allergene, contient, traces }: AllergeneFiche) {
    const concernes = [...contient, ...traces].flatMap((id) => {
      const i = ingredients.get(id);
      const e = i && entreeParSlug(entreeDe(i));
      return i && e ? [{ i, e }] : [];
    });
    const notes = new Set(concernes.flatMap(({ e }) => notePour(e, allergene) ?? []));
    // Que mettre à la place, ingrédient par ingrédient (seulement ceux qui en contiennent).
    const solutions = new Map(
      concernes
        .filter(({ i }) => contient.includes(i.id))
        .flatMap(({ i, e }) => {
          if (i.facultatif) return [[i.nom, t("facultatif")] as const];
          const r = remplacementSans(e, allergene, entreeParSlug);
          if (!r) return [];
          // Le remplaçant peut apporter un autre allergène (arachide → tahini, du sésame) : on le dit.
          const autres = new Set(
            r.par.flatMap((slug) => entreeParSlug(slug)?.allergenes?.contient ?? []),
          );
          const vers = r.texte.charAt(0).toLocaleLowerCase("fr") + r.texte.slice(1);
          const liste = [...autres].map((a) => tl(`allergene.${a}`).toLocaleLowerCase()).join(", ");
          return [[i.nom, liste ? `${vers} (${t("contientListe", { liste })})` : vers] as const];
        }),
    );
    return (
      <>
        <p>
          <strong>
            {t("dans", {
              allergene: tl(`allergene.${allergene}`),
              liste: noms(contient.length ? contient : traces).join(", "),
            })}
          </strong>
        </p>
        {contient.length > 0 && traces.length > 0 && (
          <p>{t("tracesDans", { liste: noms(traces).join(", ") })}</p>
        )}
        {[...notes].map((n) => (
          <p key={n}>{n}</p>
        ))}
        {[...solutions].map(([de, vers]) => (
          <p key={de}>
            {de} → <strong>{vers}</strong>
          </p>
        ))}
      </>
    );
  }

  const groupe = (genre: "contient" | "traces"): GroupeEtiquettes => ({
    titre: t(genre),
    liste: bilan[genre].map((a) => ({
      cle: a.allergene,
      ids: [...a.contient, ...a.traces],
      etiquette: (
        <Etiquette genre={genre} picto={<Picto nom={a.allergene} />}>
          {tl(`allergene.${a.allergene}`)}
        </Etiquette>
      ),
      texte: expliquer(a),
    })),
  });

  const attentions = new Map<Attention, string[]>();
  for (const c of fiche.conseils) {
    const a = attentionDe(c);
    if (a) attentions.set(a, [...(attentions.get(a) ?? []), c]);
  }
  const attention: GroupeEtiquettes = {
    titre: t("attention"),
    liste: [...attentions].map(([a, conseils]) => ({
      cle: a,
      ids: [],
      etiquette: (
        <Etiquette genre="attention" picto={<Picto nom={PICTO_ATTENTION[a]} />}>
          {t(`attentions.${a}`)}
        </Etiquette>
      ),
      texte: conseils.map((c) => <p key={c}>{c}</p>),
    })),
  };

  return (
    <>
      <Etiquettes
        groupes={[groupe("contient"), groupe("traces"), attention].filter((g) => g.liste.length)}
      />
      {!bilan.contient.length && !bilan.traces.length && !bilan.inconnus.length && (
        <p className={styles.rien}>{t("aucun")}</p>
      )}
      {bilan.inconnus.length > 0 && (
        <p className={styles.rien}>{t("inconnus", { liste: noms(bilan.inconnus).join(", ") })}</p>
      )}
    </>
  );
}
