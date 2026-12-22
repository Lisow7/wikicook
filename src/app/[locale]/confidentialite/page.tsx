import { metaPageFixe, PageFixe } from "../_fixes/PageFixe";

export async function generateMetadata({ params }: PageProps<"/[locale]/confidentialite">) {
  return metaPageFixe("confidentialite", (await params).locale);
}

export default async function Page({ params }: PageProps<"/[locale]/confidentialite">) {
  return <PageFixe id="confidentialite" locale={(await params).locale} />;
}
