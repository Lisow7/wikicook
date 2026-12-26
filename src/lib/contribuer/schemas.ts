import "server-only";
import { z } from "zod";
import {
  CIBLE,
  COMMENT_SAIT,
  LIMITES,
  TYPES_ERREUR,
  TYPES_ILLICITE,
  TYPES_MOT,
} from "@/lib/domain/signalement";

/** Revalidation côté serveur de tout ce qu'envoie le formulaire « Signaler » (SPEC § 8.2). */
const texte = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === "" ? null : v))
    .nullish();

const commun = {
  fiche: z
    .string()
    .regex(/^[a-z0-9]+(-[a-z0-9]+)*\/[a-z0-9]+(-[a-z0-9]+)*$/)
    .nullish(),
  cible: z.string().regex(CIBLE),
  langue: z.enum(["fr", "en"]).default("fr"),
  jeton: z.string().max(2048).default(""),
  // Pot de miel : un champ caché que seuls les robots remplissent (planche WK-61).
  site: z.string().max(0).optional(),
};

export const schemaSignalement = z.discriminatedUnion("genre", [
  z.strictObject({
    genre: z.literal("error"),
    type: z.enum([...TYPES_ERREUR, ...TYPES_MOT]),
    ecrit: texte(LIMITES.texte),
    juste: texte(LIMITES.texte),
    comment: z.array(z.enum(COMMENT_SAIT)).max(3).default([]),
    ...commun,
  }),
  z.strictObject({
    genre: z.literal("illegal"),
    type: z.enum(TYPES_ILLICITE),
    explication: z.string().trim().min(10).max(LIMITES.explication),
    nom: z.string().trim().min(2).max(LIMITES.nom),
    email: z.email().max(LIMITES.email),
    bonneFoi: z.literal(true),
    ...commun,
  }),
]);

export type Signalement = z.infer<typeof schemaSignalement>;
