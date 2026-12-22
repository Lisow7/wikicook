import { metaPageFixe, PageFixe } from "../_fixes/PageFixe";

export async function generateMetadata({ params }: PageProps<"/[locale]/conditions">) {
  return metaPageFixe("conditions", (await params).locale);
}

export default async function Page({ params }: PageProps<"/[locale]/conditions">) {
  return <PageFixe id="conditions" locale={(await params).locale} />;
}
