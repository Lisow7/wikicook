"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { useTranslations } from "next-intl";
import { Plat } from "@/components/Plat/Plat";
import { estEvite } from "@/lib/appareil/eviter";
import { useHistorique } from "@/lib/appareil/historique";
import {
  ecrireEtat,
  ENVIES,
  lireEtat,
  tirer,
  voir,
  type Envie,
  type Etat,
} from "@/lib/domain/surprise";
import styles from "./Surprise.module.css";

type PlatSurprise = {
  slug: string;
  titre: string;
  /** La langue de la recette, si ce n'est pas celle de la page. */
  langue?: string;
  region: string;
  /** Le pays et une bonne raison de le faire. */
  texte: string;
  href: string;
  envies: readonly Envie[];
  /** Allergènes et régimes qu'il ne respecte pas : « gluten vegan ». */
  pasPour: string;
};

/** Le temps que la cloche se repose (ms), comme dans la feuille de style. */
const REPOS = 550;
const calme = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const jamais = () => () => {};

/**
 * La cloche de « Surprends-moi » : on la soulève, un plat est dessous, sur la nappe de sa région. Le
 * plat est tiré avant qu'on ne la touche : son dessin a le temps d'arriver. Tout est gardé dans
 * l'historique du navigateur : en revenant d'une recette, la cloche est encore levée.
 */
export function Surprise({ plats, maTable }: { plats: PlatSurprise[]; maTable: string }) {
  const t = useTranslations("Surprise");
  const [texte, garder] = useHistorique("wkSurprise");
  const { envie, ici, levee, vus } = lireEtat(texte);
  const surLAppareil = useSyncExternalStore(
    jamais,
    () => true,
    () => false,
  );
  const recette = useRef<HTMLAnchorElement>(null);
  const suivre = useRef(false);

  // « Ma table » se lit sur l'appareil : le serveur ne propose encore rien.
  const permis = surLAppareil ? plats.filter((p) => !estEvite(p.pasPour)) : [];
  const possibles = permis.filter((p) => !envie || p.envies.includes(envie));
  const plat = possibles.find((p) => p.slug === ici);
  const dernier = plats.find((p) => p.slug === vus.at(-1));
  const vide = surLAppareil && !possibles.length;
  const ouverte = levee && !!plat;
  // Sous la cloche qui se repose, le plat d'avant reste jusqu'à ce qu'on ne le voie plus.
  const dessous = plat ?? dernier;

  const changer = (morceau: Partial<Etat>) =>
    garder(ecrireEtat({ envie, ici, levee, vus, ...morceau }));

  // Rien sous la cloche : on y met un plat, une fois qu'elle est reposée.
  useEffect(() => {
    if (!surLAppareil || plat || !possibles.length) return;
    const attente = setTimeout(
      () => changer({ ici: tirer(possibles, vus, dernier?.region)!.slug }),
      dernier && !calme() ? REPOS : 0,
    );
    return () => clearTimeout(attente);
    // `texte` porte tout l'état ; le reste ne change qu'avec lui.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [texte, surLAppareil]);

  // Le bouton de la cloche s'en va avec elle : le clavier passe à la recette.
  useEffect(() => {
    if (ouverte && suivre.current) recette.current?.focus({ preventScroll: true });
    suivre.current = false;
  }, [ouverte]);

  /** Le plat montré rejoint les « déjà vus ». Un plat resté caché ne compte pas. */
  const quitter = () => (ouverte ? voir(vus, ici) : vus);

  const choisir = (e: Envie | null) => changer({ envie: e, ici: "", levee: false, vus: quitter() });

  const passes = vus
    .filter((s) => s !== ici)
    .flatMap((s) => permis.find((p) => p.slug === s) ?? [])
    .slice(-4);

  return (
    <div className={styles.scene} data-levee={ouverte || undefined}>
      <div aria-hidden="true" className={styles.nappe} data-nappe={dessous?.region} />
      <h1>{t("titre")}</h1>
      <div role="group" aria-label={t("envies")} className={styles.envies}>
        {ENVIES.map((e) => (
          <button
            key={e}
            type="button"
            aria-pressed={envie === e}
            onClick={() => choisir(envie === e ? null : e)}
          >
            <span>{t(`envie.${e}`)}</span>
          </button>
        ))}
      </div>

      <div className={styles.dessous}>
        {dessous && <Plat key={dessous.slug} premier slug={dessous.slug} />}
        <button
          type="button"
          aria-label={t("soulever")}
          disabled={ouverte || vide}
          onClick={() => {
            suivre.current = true;
            changer({ levee: true });
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- dessin vectoriel, sans taille à choisir. */}
          <img src="/dessins/cloche.svg" alt="" width={300} height={300} fetchPriority="high" />
        </button>
      </div>

      <div className={styles.annonce}>
        <div role="status">
          {vide ? (
            <>
              <h2>{t("rien")}</h2>
              <p>
                {envie && permis.length
                  ? t("rienEnvie", { envie: t(`envie.${envie}`) })
                  : t("rienTable")}
              </p>
            </>
          ) : ouverte ? (
            <>
              <h2 lang={plat.langue}>{plat.titre}</h2>
              <p>{plat.texte}</p>
            </>
          ) : (
            <>
              <h2>{t("question")}</h2>
              <p>{t("aide")}</p>
            </>
          )}
        </div>
        {vide ? (
          <div className={styles.actions}>
            <Link href={maTable} prefetch={false}>
              {t("maTable")}
            </Link>
            {envie && permis.length > 0 && (
              <button type="button" data-plein onClick={() => choisir(null)}>
                {t("enlever", { envie: t(`envie.${envie}`) })}
              </button>
            )}
          </div>
        ) : (
          levee && (
            <div className={styles.actions}>
              {possibles.length > 1 && (
                <button
                  type="button"
                  // La cloche se repose, puis se relève sur le suivant.
                  onClick={() => ouverte && changer({ ici: "", vus: quitter() })}
                >
                  {t("autre")}
                </button>
              )}
              <Link ref={recette} href={dessous?.href ?? ""} prefetch={false} data-plein>
                {t("voir")}
                {dessous && <span className={styles.lecteur}> : {dessous.titre}</span>}
              </Link>
            </div>
          )
        )}
        <div className={styles.vus}>
          {passes.length > 0 && <span>{t("vus")}</span>}
          {passes.map((p) => (
            <button
              key={p.slug}
              type="button"
              aria-label={t("revoir", { plat: p.titre })}
              onClick={() =>
                changer({
                  // Il ne répond peut-être pas à l'envie du moment.
                  envie: envie && p.envies.includes(envie) ? envie : null,
                  ici: p.slug,
                  levee: true,
                  vus: voir(vus, ouverte ? ici : ""),
                })
              }
            >
              <Plat petit slug={p.slug} />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
