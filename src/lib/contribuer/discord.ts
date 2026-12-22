import "server-only";

/**
 * Salon-forum Discord des relecteurs (CA10.3, SPEC § 8.6). L'adresse du webhook reste sur le
 * serveur. Chaque signalement ouvre un fil ; un changement de statut y ajoute un message.
 * Aucune mention possible (allowed_mentions vide), aucun aperçu de lien (drapeau 4).
 * Discord ne pilote rien : s'il ne répond pas, le signalement est quand même enregistré.
 */
const SANS_APERCU = 4;

function adresse(): string | null {
  const url = process.env.DISCORD_WEBHOOK_SIGNALEMENTS?.trim();
  // Hors Vercel (CI, poste local), un faux Discord local peut recevoir les messages des tests.
  const local =
    !process.env.VERCEL &&
    /^http:\/\/127\.0\.0\.1:[0-9]+\/api\/webhooks\/[0-9]+\/[\w-]+$/.test(url ?? "");
  return url &&
    (local ||
      /^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/[0-9]+\/[\w-]+$/.test(
        url,
      ))
    ? url
    : null;
}

async function poster(parametres: string, corps: Record<string, unknown>): Promise<unknown> {
  const url = adresse();
  if (!url) return null;
  const r = await fetch(`${url}?${parametres}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...corps, allowed_mentions: { parse: [] }, flags: SANS_APERCU }),
    signal: AbortSignal.timeout(5000),
  });
  if (!r.ok) throw new Error(`Discord a répondu ${r.status}`);
  return r.json();
}

/** Ouvre un fil dans le forum ; renvoie son identifiant, ou null si Discord n'est pas branché. */
export async function ouvrirFil(titre: string, contenu: string): Promise<string | null> {
  const lu = (await poster("wait=true", { thread_name: titre, content: contenu })) as {
    channel_id?: string;
  } | null;
  return lu?.channel_id && /^[0-9]{5,25}$/.test(lu.channel_id) ? lu.channel_id : null;
}

/** Ajoute un message dans un fil existant. */
export async function ecrireDansFil(fil: string, contenu: string): Promise<void> {
  if (!/^[0-9]{5,25}$/.test(fil)) return;
  await poster(`wait=true&thread_id=${fil}`, { content: contenu });
}
