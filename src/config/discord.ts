import { INVITATION_DISCORD } from "./site";

/** /discord mène à l'invitation du moment ; temporaire (307), pour pouvoir la changer. */
export function redirectionDiscord(invitation: string = INVITATION_DISCORD) {
  if (!invitation) return [];
  return [
    {
      source: "/discord",
      destination: `https://discord.gg/${invitation}`,
      permanent: false,
    },
  ];
}
