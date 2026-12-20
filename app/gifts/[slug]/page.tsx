import { TEMPLATES, templateBySlug } from "@chotto/core";
import { TemplateDetail } from "@/components/TemplatePages";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, pageMetadata, templateDescription } from "@/lib/seo";
export function generateStaticParams() { return TEMPLATES.map(t => ({ slug: t.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = templateBySlug(slug);
  if (!t) return {};
  return pageMetadata({
    title: `${t.bn.name} · ফ্রি অনলাইন উপহার | ছোট্ট হাসি`,
    description: templateDescription(t, "bn"),
    path: "/gifts/" + slug, locale: "bn", altPath: "/en/gifts/" + slug,
  });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = templateBySlug(slug);
  return <>
    {t && <JsonLd data={breadcrumbLd([
      { name: "হোম", path: "/" },
      { name: "সব উপহার", path: "/gifts" },
      { name: t.bn.name, path: "/gifts/" + slug },
    ])} />}
    <TemplateDetail slug={slug} locale="bn" />
  </>;
}
