import { getTranslations } from "next-intl/server";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { Picto } from "@/components/Etiquette/pictos";
import { Link } from "@/i18n/navigation";
import { entreeDe, type Fiche } from "@/lib/contenu/schema";
import { entreeParSlug } from "@/lib/data/lexique";
import {
  attentionDe,
  notePour,
  remplacementPour,
  remplacementSansAlcool,
  REGIMES,
  type Allergene,
  type AllergeneFiche,
  type Attention,
  type Bilan,
  type Regime,
} from "@/lib/domain/etiquettes";
import { Etiquettes, type GroupeEtiquettes } from "./Etiquettes";
import styles from "./Etiquettes.module.css";

const PICTO_ATTENTION = {
  oeuf: "oeufs",
  cru: "alerte",
  riz: "froid",
  piment: "piment",
  cuire: "alerte",
} as const;

/** « Contient », « Traces possibles » et « Attention en cuisine » (planche F16, B1 et D5). */
export async function Allergenes({ fiche, bilan }: { fiche: Fiche; bilan: Bilan }) {
  const t = await getTranslations("Etiquettes");
  const tl = await getTranslations("Lexique");
  const ingredients = new Map(fiche.ingredients.flatMap((g) => g.liste.map((i) => [i.id, i])));
  const noms = (ids: string[]) => [...new Set(ids.map((id) => ingredients.get(id)?.nom ?? id))];

  const trouver = (slug: string) => entreeParSlug(slug, fiche.langue);
  const lire = (ids: string[]) =>
    ids.flatMap((id) => {
      const i = ingredients.get(id);
      const e = i && trouver(entreeDe(i));
      return i && e ? [{ i, e }] : [];
    });

  const minuscule = (x: string) => x.charAt(0).toLocaleLowerCase(fiche.langue) + x.slice(1);

  /** Que mettre à la place, ingrédient par ingrédient : « ghee → huile neutre ». */
  function solutions(ids: string[], evite: Allergene | Regime) {
    const lignes = new Map(
      lire(ids).flatMap(({ i, e }) => {
        if (i.facultatif) return [[i.nom, t("facultatif")] as const];
        const r = remplacementPour(e, evite, trouver);
        if (!r) return [];
        // Le remplaçant peut apporter un autre allergène (arachide → tahini, du sésame) : on le dit.
        const autres = new Set(r.par.flatMap((slug) => trouver(slug)?.allergenes?.contient ?? []));
        const vers = minuscule(r.texte);
        const liste = [...autres].map((a) => tl(`allergene.${a}`).toLocaleLowerCase()).join(", ");
        return [[i.nom, liste ? `${vers} (${t("contientListe", { liste })})` : vers] as const];
      }),
    );
    return [...lignes].map(([de, vers]) => (
      <p key={de}>
        {de} → <strong>{vers}</strong>
      </p>
    ));
  }

  function expliquer({ allergene, contient, traces }: AllergeneFiche) {
    const notes = new Set(
      lire([...contient, ...traces]).flatMap(({ e }) => notePour(e, allergene) ?? []),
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
        {solutions(contient, allergene)}
        <p>
          <Link prefetch={false} href="/ma-table">
            {t("reglerTable")}
          </Link>
        </p>
      </>
    );
  }

  const groupe = (genre: "contient" | "traces"): GroupeEtiquettes => ({
    titre: t(genre),
    liste: bilan[genre].map((a) => ({
      cle: a.allergene,
      pasPour: a.allergene,
      ids: [...a.contient, ...a.traces],
      etiquette: (
        <Etiquette genre={genre} picto={<Picto nom={a.allergene} />}>
          {tl(`allergene.${a.allergene}`)}
          <span className={etiquette.lecteurEvite}>, {t("aEviter")}</span>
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

  const alcool = bilan.alcool.length
    ? [
        {
          cle: "alcool",
          ids: bilan.alcool,
          texte: (
            <>
              {lire(bilan.alcool).map(({ i, e }) => {
                const r = i.facultatif
                  ? { texte: t("facultatif"), effet: "" }
                  : remplacementSansAlcool(i.nom, fiche.remplacer, e, trouver);
                return (
                  r && (
                    <p key={i.id}>
                      {i.nom} → <strong>{minuscule(r.texte)}</strong>
                      {r.effet && `. ${r.effet}`}
                    </p>
                  )
                );
              })}
              <p>{t("alcoolReste")}</p>
            </>
          ),
        },
      ]
    : [];

  return (
    <>
      <Etiquettes
        groupes={[groupe("contient"), groupe("traces"), attention].filter((g) => g.liste.length)}
        // Sans étiquette ici : ouvert depuis « Pas pour votre table » ou « Avec de l'alcool ».
        regimes={[
          ...alcool,
          ...REGIMES.filter((r) => bilan.refuse[r].length > 0).map((r) => ({
            cle: r,
            ids: bilan.refuse[r],
            texte: (
              <>
                <p>
                  <strong>{t(`refuse.${r}`, { liste: noms(bilan.refuse[r]).join(", ") })}</strong>
                </p>
                {solutions(bilan.refuse[r], r)}
              </>
            ),
          })),
        ]}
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
