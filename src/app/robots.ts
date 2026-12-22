import type { MetadataRoute } from "next";
import { OUVERT_AUX_MOTEURS } from "@/config/site";
import { reglesRobots } from "@/lib/referencement/robots";

// Fermé aux moteurs jusqu'à l'ouverture publique (`OUVERT_AUX_MOTEURS`).
export default function robots(): MetadataRoute.Robots {
  return reglesRobots(OUVERT_AUX_MOTEURS);
}
