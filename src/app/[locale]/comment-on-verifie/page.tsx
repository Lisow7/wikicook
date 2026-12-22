import { metaPageFixe, PageFixe } from "../_fixes/PageFixe";

export async function generateMetadata({ params }: PageProps<"/[locale]/comment-on-verifie">) {
  return metaPageFixe("comment-on-verifie", (await params).locale);
}

export default async function Page({ params }: PageProps<"/[locale]/comment-on-verifie">) {
  return <PageFixe id="comment-on-verifie" locale={(await params).locale} />;
}
