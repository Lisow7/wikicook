import { metaPageFixe, PageFixe } from "../_fixes/PageFixe";

export async function generateMetadata({ params }: PageProps<"/[locale]/accessibilite">) {
  return metaPageFixe("accessibilite", (await params).locale);
}

export default async function Page({ params }: PageProps<"/[locale]/accessibilite">) {
  return <PageFixe id="accessibilite" locale={(await params).locale} />;
}
