import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { EnTete } from "@/components/EnTete/EnTete";
import { Carre } from "@/components/Etiquette/Carre";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import etiquette from "@/components/Etiquette/Etiquette.module.css";
import { EtiquettesBilan } from "@/components/Etiquette/EtiquettesBilan";
import { Picto, type NomPicto } from "@/components/Etiquette/pictos";
import { Icone } from "@/components/Navigation/icones";
import { Link } from "@/i18n/navigation";
import type { Locale } from "@/i18n/routing";
import { estIngredient, type Entree } from "@/lib/contenu/lexique";
import { autresLangues } from "@/lib/contenu/lireLexique";
import { regionParId } from "@/lib/contenu/regions";
import { bilanEntree } from "@/lib/data/etiquettes";
import { entreeParSlug, fichesAvec, leLexique } from "@/lib/data/lexique";
import { doseCommune, lieuxDe, nomsDuMot, saisonCourte, type Lieu } from "@/lib/domain/mot";
import styles from "../lexique.module.css";
import { Cadre } from "./Cadre";
import mot from "./PageMot.module.css";
import { Partager } from "./Partager";

const PICTO_LIEU: Partial<Record<Lieu, NomPicto>> = { frais: "froid", congele: "gel" };

function Bloc({
  id,
  titre,
  dessin,
  children,
}: {
  id: string;
  titre: string;
  dessin: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className={mot.bloc} aria-labelledby={`titre-${id}`}>
      <h2 id={`titre-${id}`}>
        {dessin}
        {titre}
      </h2>
      {children}
    </section>
  );
}

/** Un mot du lexique (planches F16, C1 et F12, D4) : l'essentiel sans rien ouvrir. */
export async function PageMot({ e, locale }: { e: Entree; locale: Locale }) {
  const t = await getTranslations("Lexique");
  const te = await getTranslations("Etiquettes");
  const { wikidata } = leLexique(locale);
  const fiches = await fichesAvec(e.slug, locale);
  const nomLangue = new Intl.DisplayNames([locale], { type: "language" });
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" });
  const voir = e.voir_aussi.flatMap((slug) => entreeParSlug(slug, locale) ?? []);
  const noms = nomsDuMot(e.autres_noms);
  const traductions = autresLangues(e, wikidata);
  const ingredient = estIngredient(e.categorie);
  const lieux = e.conservation ? lieuxDe(e.conservation) : [];
  const saison = e.saison ? saisonCourte(e.saison) : null;
  const dose = doseCommune(e.remplacer);
  const pratique = [
    ["choisir", e.choisir],
    // L'étiquette dit déjà « Juillet à septembre ».
    ["saison", saison ? undefined : e.saison],
    ["conserver", e.conservation],
    ["bonASavoir", e.bon_a_savoir],
  ].flatMap(([cle, texte]) => (cle && texte ? [{ cle, texte }] : []));

  const signaler = (type?: "source") => ({
    pathname: "/signaler/lexique/[slug]" as const,
    params: { slug: e.slug },
    ...(type ? { query: { type } } : {}),
  });

  return (
    <>
      <EnTete
        actif="lexique"
        retour={{
          href: { pathname: "/lexique/[slug]", params: { slug: e.categorie } },
          nom: t(`categories.${e.categorie}`),
        }}
      />
      <Cadre categorie={e.categorie} mot={e.nom} adresse={e.slug} langue={e.langue}>
        <div className={mot.colonnes}>
          <div>
            <div className={mot.tete}>
              <h1 className={`${styles.titre} ${mot.titre}`}>{e.nom}</h1>
              <Partager
                titre={e.nom}
                textes={{
                  partager: t("partager"),
                  copie: t("lienCopie"),
                  impossible: t("partageImpossible"),
                }}
              />
            </div>
            {noms.ligne.length > 0 && (
              <p className={mot.noms}>
                <span className={etiquette.lecteur}>{t("aussi")} </span>
                {noms.ligne.join(" · ")}
              </p>
            )}
            <p className={mot.definition}>{e.definition}</p>
            {ingredient && (
              <ul className={`${etiquette.liste} ${mot.etiquettes}`} aria-label={t("enBref")}>
                <EtiquettesBilan bilan={bilanEntree(e)} traces />
                {saison && (
                  <li>
                    <Etiquette genre="pratique" picto={<Picto nom="soleil" />}>
                      {saison}
                    </Etiquette>
                  </li>
                )}
                {lieux.map((lieu) => {
                  const dessin = PICTO_LIEU[lieu];
                  return (
                    <li key={lieu}>
                      <Etiquette genre="pratique" picto={dessin && <Picto nom={dessin} />}>
                        {t(`lieux.${lieu}`)}
                      </Etiquette>
                    </li>
                  );
                })}
              </ul>
            )}
            {ingredient && (e.allergenes?.note || !e.allergenes) && (
              <p className={mot.note}>{e.allergenes?.note ?? t("sansAllergene")}</p>
            )}

            <div className={mot.blocs}>
              {/* « Remplacer » en premier (CA5.1), avec dose et effet (CA6.1). */}
              {e.remplacer.length > 0 && (
                <Bloc
                  id="remplacer"
                  titre={dose ? t("remplacerDose", { dose }) : t("remplacer")}
                  dessin={<Picto nom="remplacer" taille={22} />}
                >
                  <ul className={mot.options}>
                    {e.remplacer.map((r) => {
                      const apporte = new Set(
                        r.par.flatMap(
                          (slug) => entreeParSlug(slug, locale)?.allergenes?.contient ?? [],
                        ),
                      );
                      return (
                        <li key={r.texte}>
                          <strong>{r.texte}</strong>{" "}
                          {r.ratio && (
                            <span className={mot.dose}>
                              {r.pour === r.ratio
                                ? t("memeQuantite")
                                : !dose && r.pour
                                  ? `${r.pour} → ${r.ratio}`
                                  : r.ratio}
                            </span>
                          )}
                          <p>{r.effet}</p>
                          {/* Le remplaçant peut apporter un autre allergène : on le dit. */}
                          {apporte.size > 0 && (
                            <span className={mot.apporte}>
                              {[...apporte].map((a) => (
                                <span key={a} data-pas-pour={a}>
                                  <Etiquette genre="contient" picto={<Picto nom={a} taille={18} />}>
                                    <span className={etiquette.lecteur}>{te("contient")} : </span>
                                    {t(`allergene.${a}`)}
                                    <span className={etiquette.lecteurEvite}>
                                      , {te("aEviter")}
                                    </span>
                                  </Etiquette>
                                </span>
                              ))}
                            </span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </Bloc>
              )}
              {pratique.length > 0 && (
                <Bloc id="pratique" titre={t("pratique")} dessin={<Picto nom="info" taille={22} />}>
                  <dl className={mot.pratique}>
                    {pratique.map(({ cle, texte }) => (
                      <div key={cle}>
                        <dt>{t(cle as "choisir" | "saison" | "conserver" | "bonASavoir")}</dt>
                        <dd>{texte}</dd>
                      </div>
                    ))}
                  </dl>
                </Bloc>
              )}
            </div>
          </div>

          <div className={mot.blocs}>
            {fiches.length > 0 && (
              <Bloc id="recettes" titre={t("dansLesRecettes")} dessin={<Icone nom="marmite" />}>
                <ul className={etiquette.liste}>
                  {fiches.map((f) => (
                    <li key={f.slug}>
                      <Link
                        prefetch={false}
                        className={etiquette.bouton}
                        href={{
                          pathname: "/recettes/[region]/[slug]",
                          params: {
                            region: regionParId(f.region)?.[locale].slug ?? f.region,
                            slug: f.slug,
                          },
                        }}
                      >
                        <Etiquette genre="pratique" picto={<Carre region={f.region} />}>
                          {f.titre}
                        </Etiquette>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Bloc>
            )}
            {voir.length > 0 && (
              <Bloc id="voir-aussi" titre={t("voirAussi")} dessin={<Icone nom="lexique" />}>
                <ul className={etiquette.liste}>
                  {voir.map((v) => (
                    <li key={v.slug}>
                      <Link
                        prefetch={false}
                        className={etiquette.bouton}
                        href={{ pathname: "/lexique/[slug]", params: { slug: v.slug } }}
                      >
                        <Etiquette genre="pratique">{v.nom}</Etiquette>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Bloc>
            )}
          </div>

          <div className={mot.suite}>
            {(noms.ailleurs.length > 0 || traductions.length > 0) && (
              <details className={mot.pli}>
                <summary>{t("ailleurs")}</summary>
                <dl className={mot.pratique}>
                  {noms.ailleurs.map((n) => (
                    <div key={`${n.ou}-${n.nom}`}>
                      <dt className={mot.ou}>{n.ou}</dt>
                      <dd>{n.nom}</dd>
                    </div>
                  ))}
                  {traductions.map((l) => (
                    <div key={l.langue}>
                      <dt className={mot.ou}>{nomLangue.of(l.langue)}</dt>
                      <dd lang={l.langue}>{l.nom}</dd>
                    </div>
                  ))}
                </dl>
                {e.wikidata && traductions.length > 0 && (
                  <p className={styles.meta}>
                    {t("nomsWikidata", { date: date.format(new Date(wikidata.copie_du)) })}{" "}
                    <a
                      href={`https://www.wikidata.org/wiki/${e.wikidata}`}
                      rel="noopener noreferrer external"
                    >
                      {e.wikidata}
                    </a>
                  </p>
                )}
              </details>
            )}
            {e.sources.length > 0 && (
              <details className={mot.pli}>
                <summary>{t("sources")}</summary>
                <ul className={mot.sources}>
                  {e.sources.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} rel="noopener noreferrer external">
                        {s.titre}
                      </a>
                      <span>
                        {s.auteur} · {date.format(new Date(s.consulte_le))}
                      </span>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <aside className={mot.erreur} aria-labelledby="erreur-mot">
              <h2 id="erreur-mot">{t("erreur")}</h2>
              <Link prefetch={false} href={signaler()}>
                {t("signaler")}
              </Link>
            </aside>
            {e.sources.length === 0 && (
              <p className={`${styles.meta} ${mot.statut}`}>
                {t.rich("sansSource", {
                  lien: (texte) => (
                    <Link prefetch={false} href={signaler("source")}>
                      {texte}
                    </Link>
                  ),
                })}
              </p>
            )}
            {locale !== e.langue && <p className={styles.meta}>{t("enFrancais")}</p>}
          </div>
        </div>
      </Cadre>
    </>
  );
}
