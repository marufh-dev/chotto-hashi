import { TEMPLATES, templateBySlug } from "@chotto/core";
import { TemplateDetail } from "@/components/TemplatePages";
export function generateStaticParams() { return TEMPLATES.map(t => ({ slug: t.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const t = templateBySlug(slug);
  return { title: t?.en.name, description: t?.en.tagline, alternates: { canonical: `/en/gifts/${slug}`, languages: { bn: `/gifts/${slug}`, en: `/en/gifts/${slug}` } } };
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; return <TemplateDetail slug={slug} locale="en" />;
}
