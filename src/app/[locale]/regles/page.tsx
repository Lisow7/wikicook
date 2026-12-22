import { metaPageFixe, PageFixe } from "../_fixes/PageFixe";

export async function generateMetadata({ params }: PageProps<"/[locale]/regles">) {
  return metaPageFixe("regles", (await params).locale);
}

export default async function Page({ params }: PageProps<"/[locale]/regles">) {
  return <PageFixe id="regles" locale={(await params).locale} />;
}
