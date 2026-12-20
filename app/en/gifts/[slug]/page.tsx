import { TEMPLATES, templateBySlug } from "@chotto/core";
import { TemplateDetail } from "@/components/TemplatePages";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, pageMetadata, templateDescription } from "@/lib/seo";
export function generateStaticParams() { return TEMPLATES.map(t => ({ slug: t.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = templateBySlug(slug);
  if (!t) return {};
  return pageMetadata({
    title: `${t.en.name} · Free Online Gift | Chotto Hashi`,
    description: templateDescription(t, "en"),
    path: "/en/gifts/" + slug, locale: "en", altPath: "/gifts/" + slug,
  });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = templateBySlug(slug);
  return <>
    {t && <JsonLd data={breadcrumbLd([
      { name: "Home", path: "/en" },
      { name: "All gifts", path: "/en/gifts" },
      { name: t.en.name, path: "/en/gifts/" + slug },
    ])} />}
    <TemplateDetail slug={slug} locale="en" />
  </>;
}
