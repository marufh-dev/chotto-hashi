import { TEMPLATES, templateBySlug } from "@chotto/core";
import { TemplateMake } from "@/components/TemplatePages";
import { pageMetadata, templateDescription } from "@/lib/seo";
export function generateStaticParams() { return TEMPLATES.map(t => ({ slug: t.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = templateBySlug(slug);
  if (!t) return {};
  return pageMetadata({
    title: `${t.en.name} — Make a Free Gift | Chotto Hashi`,
    description: templateDescription(t, "en"),
    path: "/en/gifts/" + slug + "/make", locale: "en", altPath: "/gifts/" + slug + "/make",
  });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; return <TemplateMake slug={slug} locale="en" />;
}
