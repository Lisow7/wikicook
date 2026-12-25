import type { ReactNode } from "react";
import { getTranslations } from "next-intl/server";
import { Etiquette } from "@/components/Etiquette/Etiquette";
import { Picto, type NomPicto } from "@/components/Etiquette/pictos";
import { Link } from "@/i18n/navigation";
import type { Fiche } from "@/lib/contenu/schema";
import { lireConservation } from "@/lib/domain/etiquettes";
import styles from "./Astuces.module.css";

function Bloc({ titre, picto, children }: { titre: string; picto: NomPicto; children: ReactNode }) {
  return (
    <section className={styles.bloc}>
      <h3>
        <Picto nom={picto} taille={22} />
        {titre}
      </h3>
      {children}
    </section>
  );
}

/** Troisième onglet de la fiche (planche F16, B5) : à la place des cinq volets du bas de page. */
export async function Astuces({ fiche }: { fiche: Fiche }) {
  const t = await getTranslations("Recette");
  const te = await getTranslations("Etiquettes");
  const { nom_origine: origine } = fiche;
  return (
    <div className={styles.astuces}>
      <h2 className={styles.titre}>{t("astuces")}</h2>
      {fiche.conservation.length > 0 && (
        <Bloc titre={t("conservation")} picto="froid">
          <ul lang={fiche.langue}>
            {fiche.conservation.map((c) => {
              const { durees, reste } = lireConservation(c);
              return (
                <li key={c}>
                  {durees.map((d) => (
                    <Etiquette
                      key={`${d.lieu}-${d.n}`}
                      genre="pratique"
                      picto={<Picto nom={d.lieu === "frais" ? "froid" : "gel"} />}
                    >
                      {te(`${d.lieu}.${d.unite}`, { n: d.n })}
                    </Etiquette>
                  ))}
                  {reste && <span>{reste}</span>}
                </li>
              );
            })}
          </ul>
        </Bloc>
      )}
      {fiche.conseils.length > 0 && (
        <Bloc titre={t("bonASavoir")} picto="info">
          <ul lang={fiche.langue}>
            {fiche.conseils.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </Bloc>
      )}
      {fiche.si_ca_rate.length > 0 && (
        <Bloc titre={t("siCaRate")} picto="alerte">
          <dl lang={fiche.langue}>
            {fiche.si_ca_rate.map((c) => (
              <div key={c.probleme}>
                <dt>{c.probleme}</dt>
                <dd>{c.solution}</dd>
              </div>
            ))}
          </dl>
          <p>
            <Link prefetch={false} href="/sauver">
              {t("autreSouci")}
            </Link>
          </p>
        </Bloc>
      )}
      {fiche.remplacer.length > 0 && (
        <Bloc titre={t("remplacer")} picto="remplacer">
          <dl lang={fiche.langue}>
            {fiche.remplacer.map((r) => (
              <div key={`${r.de}-${r.vers}`}>
                <dt>
                  <span>{r.de}</span> → {r.vers}
                </dt>
                <dd>
                  {r.effet}
                  {r.ratio && r.ratio !== "1:1" && ` (${r.ratio})`}
                </dd>
              </div>
            ))}
          </dl>
        </Bloc>
      )}
      {fiche.variantes.length > 0 && (
        <details className={styles.pli}>
          <summary>{t("variantes")}</summary>
          <dl lang={fiche.langue}>
            {fiche.variantes.map((v) => (
              <div key={v.nom}>
                <dt>{v.nom}</dt>
                <dd>{v.texte}</dd>
              </div>
            ))}
          </dl>
        </details>
      )}
      <details className={styles.pli}>
        <summary>{t("histoire")}</summary>
        <p className={styles.origine}>
          {origine && (
            <>
              <span lang={origine.langue}>{origine.texte}</span>
              {origine.transcription && (
                <>
                  {" · "}
                  <span lang={`${origine.langue}-Latn`}>{origine.transcription}</span>
                </>
              )}
              {" · "}
            </>
          )}
          {fiche.origine.join(", ")}
        </p>
        {fiche.histoire.map((p) => (
          <p key={p} lang={fiche.langue}>
            {p}
          </p>
        ))}
      </details>
    </div>
  );
}
