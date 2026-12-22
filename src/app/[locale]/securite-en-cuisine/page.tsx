import { metaPageFixe, PageFixe } from "../_fixes/PageFixe";

export async function generateMetadata({ params }: PageProps<"/[locale]/securite-en-cuisine">) {
  return metaPageFixe("securite-en-cuisine", (await params).locale);
}

export default async function Page({ params }: PageProps<"/[locale]/securite-en-cuisine">) {
  return <PageFixe id="securite-en-cuisine" locale={(await params).locale} />;
}
