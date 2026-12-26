/**
 * « Gestion » et « Agir » (planche « Garder la main »), réservés à l'administrateur : la base le
 * revérifie à chaque appel. GET ?vue=… : ce que montre chaque écran. POST { action, … } : un geste,
 * noté au journal ; la personne concernée est prévenue par e-mail après la réponse.
 */
import { captureException } from "@sentry/nextjs";
import { after } from "next/server";
import { z } from "zod";
import { estPageSimple } from "@/i18n/pages";
import { courrielMesure, lireMesure } from "@/lib/avis/mesures";
import { envoyerCourriel } from "@/lib/avis/resend";
import { avecCompte, erreurBase, reponse, type Client } from "@/lib/compte/serveur";
import { ecrireDansFil } from "@/lib/contribuer/discord";
import { ADRESSE_FICHE, fichesPubliees } from "@/lib/contribuer/fiches";
import { siteChange } from "@/lib/data/site";
import { ANNONCE_MAX, ETATS, MOTIFS_RETRAIT, MOTIFS_SUSPENSION } from "@/lib/domain/gestion";
import { messageStatut } from "@/lib/domain/signalement";

const REFUS: Record<string, { erreur: string; statut: number }> = {
  "42501": { erreur: "role", statut: 403 },
  P0002: { erreur: "introuvable", statut: 404 },
  "22023": { erreur: "format", statut: 400 },
  "23514": { erreur: "nom", statut: 400 },
  "55000": { erreur: "impossible", statut: 409 },
  // La base n'a pas encore ces fonctions : le site peut être publié avant elle.
  PGRST202: { erreur: "base", statut: 503 },
};

function refus(quoi: string, error: { code?: string; message: string }): Response {
  const connu = REFUS[error.code ?? ""];
  if (!connu) throw erreurBase(quoi, error);
  return reponse({ erreur: connu.erreur }, connu.statut);
}

const vues = z.discriminatedUnion("vue", [
  z.object({ vue: z.literal("resume") }),
  z.object({ vue: z.literal("comptes"), q: z.string().max(60).default("") }),
  z.object({ vue: z.literal("compte"), id: z.uuid() }),
  z.object({ vue: z.literal("ecrits"), id: z.uuid() }),
  z.object({ vue: z.literal("retires") }),
  z.object({ vue: z.literal("journal"), avant: z.coerce.number().int().positive().optional() }),
  z.object({
    vue: z.literal("cible"),
    fiche: z.string().regex(ADRESSE_FICHE),
    version: z.uuid().optional(),
  }),
]);
type Vue = z.infer<typeof vues>;

/** La fonction de la base que lit chaque écran, et ses arguments. */
function lecture(d: Vue): [string, Record<string, unknown>] {
  switch (d.vue) {
    case "resume":
      return ["gestion", {}];
    case "comptes":
      return ["comptes_moderes", { p_texte: d.q }];
    case "compte":
      return ["compte_modere", { p_compte: d.id }];
    case "ecrits":
      return ["ecrits_du_compte", { p_compte: d.id }];
    case "retires":
      return ["contenus_retires", {}];
    case "journal":
      return ["journal_decisions", { p_avant: d.avant ?? null }];
    case "cible": {
      const [region, slug] = d.fiche.split("/");
      return ["cible_moderation", { p_region: region, p_slug: slug, p_version: d.version ?? null }];
    }
  }
}

export function GET(requete: Request) {
  return avecCompte(requete, async (client) => {
    const lu = vues.safeParse(Object.fromEntries(new URL(requete.url).searchParams));
    if (!lu.success) return reponse({ erreur: "format" }, 400);
    const [fonction, arguments_] = lecture(lu.data);
    const { data, error } = await client.rpc(fonction, arguments_);
    if (error) return refus(fonction, error);
    const rendu = lu.data.vue === "cible" ? (data as unknown[])[0] : (data as unknown);
    return rendu ? reponse(rendu) : reponse({ erreur: "introuvable" }, 404);
  });
}

/** Le signalement qui a mené au geste : il se règle avec lui. */
const signalement = z.uuid().optional();
const texte = z.string().trim().min(3);
const actions = z.discriminatedUnion("action", [
  z.strictObject({ action: z.literal("contributions"), etat: z.enum(ETATS) }),
  z.strictObject({
    action: z.literal("annonce"),
    fr: texte.max(ANNONCE_MAX),
    en: texte.max(ANNONCE_MAX),
    lien: z.string().refine(estPageSimple).nullable(),
    fin: z.iso.datetime(),
  }),
  z.strictObject({ action: z.literal("annonce-enlever") }),
  z.strictObject({ action: z.literal("avertir"), compte: z.uuid(), message: texte.max(1000) }),
  z.strictObject({
    action: z.literal("suspendre"),
    compte: z.uuid(),
    motif: z.enum(MOTIFS_SUSPENSION),
    jours: z.int().min(1).max(365).nullable(),
    retirer: z.boolean(),
  }),
  z.strictObject({ action: z.literal("lever"), compte: z.uuid() }),
  z.strictObject({
    action: z.literal("renommer"),
    compte: z.uuid(),
    nom: z.string().trim().min(1).max(40),
  }),
  z.strictObject({
    action: z.literal("masquer"),
    version: z.uuid(),
    motif: z.enum(MOTIFS_RETRAIT),
    signalement,
  }),
  z.strictObject({ action: z.literal("demasquer"), version: z.uuid() }),
  z.strictObject({
    action: z.literal("retirer"),
    recette: z.uuid(),
    motif: z.enum(MOTIFS_RETRAIT),
    signalement,
  }),
  z.strictObject({ action: z.literal("remettre"), recette: z.uuid() }),
  z.strictObject({
    action: z.literal("recours"),
    id: z.uuid(),
    maintenir: z.boolean(),
    reponse: z.string().trim().max(1000).default(""),
  }),
]);
type Action = z.infer<typeof actions>;

/** La fonction de la base qui fait le geste, et ses arguments. */
function geste(d: Action): [string, Record<string, unknown>] {
  switch (d.action) {
    case "contributions":
      return ["regler_contributions", { p_etat: d.etat }];
    case "annonce":
      return ["publier_annonce", { p_fr: d.fr, p_en: d.en, p_lien: d.lien, p_fin: d.fin }];
    case "annonce-enlever":
      return ["publier_annonce", { p_fr: null, p_en: null, p_lien: null, p_fin: null }];
    case "avertir":
      return ["avertir_compte", { p_compte: d.compte, p_message: d.message }];
    case "suspendre":
      return [
        "suspendre_compte",
        { p_compte: d.compte, p_motif: d.motif, p_jours: d.jours, p_retirer: d.retirer },
      ];
    case "lever":
      return ["lever_suspension", { p_compte: d.compte }];
    case "renommer":
      return ["renommer_compte", { p_compte: d.compte, p_nom: d.nom }];
    case "masquer":
      return ["masquer_version", { p_version: d.version, p_motif: d.motif }];
    case "demasquer":
      return ["demasquer_version", { p_version: d.version }];
    case "retirer":
      return ["retirer_recette", { p_recette: d.recette, p_motif: d.motif }];
    case "remettre":
      return ["remettre_recette", { p_recette: d.recette }];
    case "recours":
      return [
        "decider_recours",
        { p_id: d.id, p_maintenir: d.maintenir, p_reponse: d.reponse || null },
      ];
  }
}

const REPONSE_AU_SIGNALEMENT = {
  masquer: "Merci. Le contenu que vous avez signalé n’est plus visible.",
  retirer: "Merci. La recette que vous avez signalée n’est plus en ligne.",
} as const;

const CHANGENT_LE_SITE: readonly Action["action"][] = [
  "contributions",
  "annonce",
  "annonce-enlever",
];
const CHANGENT_LES_FICHES: readonly Action["action"][] = [
  "masquer",
  "demasquer",
  "retirer",
  "remettre",
  "recours",
];

/** L'adresse se lit maintenant, avec la session de l'administrateur ; l'envoi suit la réponse. */
async function prevenir(client: Client, mesure: string): Promise<void> {
  const { data, error } = await client.rpc("avis_mesure", { p_id: mesure });
  if (error) return void captureException(erreurBase("avis_mesure", error));
  const lu = lireMesure((data as unknown[] | null)?.[0]);
  if (!lu) return;
  const etat = lu.mesure.levee ? "levee" : lu.mesure.maintenue ? "maintenue" : "prise";
  after(async () => {
    try {
      await envoyerCourriel(lu.a, courrielMesure(lu.mesure), `mesure-${mesure}-${etat}`);
    } catch (e) {
      captureException(e);
    }
  });
}

/** Le contenu est déjà retiré : si cette étape rate, le signalement reste dans la boîte. */
async function regler(client: Client, id: string, message: string): Promise<void> {
  const { data, error } = await client.rpc("traiter_signalement", {
    p_id: id,
    p_statut: "fixed",
    p_reponse: message,
    p_bandeau: null,
  });
  if (error) return void captureException(erreurBase("regler", error));
  if (typeof data !== "string") return;
  after(async () => {
    try {
      await ecrireDansFil(data, messageStatut("fixed", message));
    } catch (e) {
      captureException(e);
    }
  });
}

export function POST(requete: Request) {
  return avecCompte(requete, async (client) => {
    const lu = actions.safeParse(await requete.json().catch(() => null));
    if (!lu.success) return reponse({ erreur: "format" }, 400);
    const d = lu.data;
    const [fonction, arguments_] = geste(d);
    const { data, error } = await client.rpc(fonction, arguments_);
    if (error) return refus(fonction, error);

    if (CHANGENT_LE_SITE.includes(d.action)) siteChange();
    if (CHANGENT_LES_FICHES.includes(d.action)) fichesPubliees();
    const mesure =
      typeof data === "string"
        ? data
        : ((data as { mesure?: string | null }[] | null)?.[0]?.mesure ?? null);
    if (mesure) await prevenir(client, mesure);
    if ((d.action === "masquer" || d.action === "retirer") && d.signalement)
      await regler(client, d.signalement, REPONSE_AU_SIGNALEMENT[d.action]);
    return reponse({ ok: true });
  });
}
