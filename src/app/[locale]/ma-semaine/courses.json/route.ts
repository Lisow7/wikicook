import { hasLocale } from "next-intl";
import { routing } from "@/i18n/routing";
import { lesCourses } from "@/lib/data/semaine";

export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => routing.locales.map((locale) => ({ locale }));

/**
 * Les ingrédients de tous les plats de « Ma semaine », le même fichier pour tout le monde : le
 * serveur ne sait pas lesquels on a choisis. Demandé seulement au moment de faire les courses.
 */
export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) return new Response(null, { status: 404 });
  return Response.json(await lesCourses(locale));
}
