import { OCCASIONS, TEMPLATES } from "@chotto/core";
import Catalog from "@/components/Catalog";
import { getSettings } from "@/lib/settings";
import { tplDisplay } from "@/lib/display";
export const dynamic = "force-dynamic";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, fitDescription, itemListLd, pageMetadata } from "@/lib/seo";
import { notFound } from "next/navigation";
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const occ = OCCASIONS.find(o => o.id === slug);
  if (!occ) return {};
  return pageMetadata({
    title: `${occ.bn} উপহার · ফ্রি অনলাইন উপহার | ছোট্ট হাসি`,
    description: fitDescription(
      `প্রিয়জনের নামে অ্যানিমেটেড ${occ.bn} সারপ্রাইজ উপহার বানাও, প্রাইভেট লিংক পাঠাও, উত্তর আর প্রতিক্রিয়া পাও। ছোট্ট হাসির ${occ.bn} টেমপ্লেটগুলো একদম ফ্রি।`,
      `প্রিয়জনের নামে অ্যানিমেটেড ${occ.bn} উপহার বানাও, লিংক পাঠাও, উত্তর পাও। সব ফ্রি।`, "bn"),
    path: `/occasion/${slug}`,
  });
}
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const occ = OCCASIONS.find(o => o.id === slug);
  if (!occ) notFound();
  const items = TEMPLATES.filter(t => t.occasion === slug);
  const settings = await getSettings();
  return <div className="wrap" style={{ paddingTop: 34 }}>
    <JsonLd data={[
      itemListLd(`${occ.bn} উপহার`, (items.length ? items : TEMPLATES).map(t => ({ name: tplDisplay(settings, t, "bn").name, path: `/gifts/${t.slug}` }))),
      breadcrumbLd([{ name: "হোম", path: "/" }, { name: "সব উপহার", path: "/gifts" }, { name: `${occ.bn} উপহার`, path: `/occasion/${slug}` }]),
    ]} />
    <span className="sticker">ফ্রি অনলাইন উপহার</span>
    <h1 style={{ fontSize: "clamp(2.6rem,7vw,4.6rem)", marginTop: 14 }}>{occ.bn} উপহার</h1>
    <p style={{ fontSize: "1.18rem", maxWidth: 640 }}>প্রিয়জনের নামে অ্যানিমেটেড {occ.bn} সারপ্রাইজ বানাও, লিংক পাঠাও, উত্তর পাও। সব ফ্রি।</p>
    <Catalog locale="bn" initialOccasion={slug} cardHeading="h2" settings={settings} />
  </div>;
}
