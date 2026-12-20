import { TEMPLATES } from "@chotto/core";
import { TemplateMake } from "@/components/TemplatePages";
export function generateStaticParams() { return TEMPLATES.map(t => ({ slug: t.slug })); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; return <TemplateMake slug={slug} locale="en" />;
}
