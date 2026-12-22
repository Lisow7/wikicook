import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function Introuvable() {
  const t = useTranslations("Introuvable");
  return (
    <main style={{ maxWidth: "40rem", margin: "0 auto", padding: "var(--e-8) var(--e-5)" }}>
      <h1>{t("titre")}</h1>
      <p>{t("texte")}</p>
      <Link href="/">{t("retour")}</Link>
    </main>
  );
}
