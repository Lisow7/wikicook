import { metaPageFixe, PageFixe } from "../_fixes/PageFixe";

export async function generateMetadata({ params }: PageProps<"/[locale]/a-propos">) {
  return metaPageFixe("a-propos", (await params).locale);
}

export default async function Page({ params }: PageProps<"/[locale]/a-propos">) {
  return <PageFixe id="a-propos" locale={(await params).locale} />;
}
