import { TEMPLATES, templateBySlug } from "@chotto/core";
import { TemplateMake } from "@/components/TemplatePages";
import { pageMetadata, templateDescription } from "@/lib/seo";
export function generateStaticParams() { return TEMPLATES.map(t => ({ slug: t.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = templateBySlug(slug);
  if (!t) return {};
  return pageMetadata({
    title: `${t.bn.name} — ফ্রি উপহার বানাও | ছোট্ট হাসি`,
    description: templateDescription(t, "bn"),
    path: "/gifts/" + slug + "/make", locale: "bn", altPath: "/en/gifts/" + slug + "/make",
  });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; return <TemplateMake slug={slug} locale="bn" />;
}
