import { metaPageFixe, PageFixe } from "../_fixes/PageFixe";

export async function generateMetadata({ params }: PageProps<"/[locale]/mentions-legales">) {
  return metaPageFixe("mentions-legales", (await params).locale);
}

export default async function Page({ params }: PageProps<"/[locale]/mentions-legales">) {
  return <PageFixe id="mentions-legales" locale={(await params).locale} />;
}
