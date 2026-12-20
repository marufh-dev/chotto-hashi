import { TEMPLATES } from "@chotto/core";
import Catalog from "@/components/Catalog";
import { getSettings } from "@/lib/settings";
import { tplDisplay } from "@/lib/display";
export const dynamic = "force-dynamic";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, itemListLd, pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata({
  title: "সব ফ্রি উপহার টেমপ্লেট · ছোট্ট হাসি",
  description: "মান ভাঙানো, জন্মদিন, ঈদ সালামি, ফাল্গুনসহ ১৬টা ফ্রি অ্যানিমেটেড উপহার টেমপ্লেট। নাম, বার্তা, ছবি, মিউজিক আর ভয়েস নোট দিয়ে লিংক বানিয়ে প্রিয়জনকে পাঠাও।",
  path: "/gifts", locale: "bn", altPath: "/en/gifts",
});
export default async function Page() {
  const settings = await getSettings();
  const c = settings.catalog.bn;
  return <div className="wrap" style={{ paddingTop: 34 }}>
    <JsonLd data={[
      itemListLd("সব উপহার", TEMPLATES.map(t => ({ name: tplDisplay(settings, t, "bn").name, path: "/gifts/" + t.slug }))),
      breadcrumbLd([{ name: "হোম", path: "/" }, { name: "সব উপহার", path: "/gifts" }]),
    ]} />
    <span className="sticker">{c.sticker}</span>
    <h1 style={{ fontSize: "clamp(2.6rem,7vw,4.6rem)", marginTop: 14 }}>{c.heading}</h1>
    {c.subtext && <p style={{ fontSize: "1.18rem", maxWidth: 640 }}>{c.subtext}</p>}
    <Catalog locale="bn" cardHeading="h2" settings={settings} />
  </div>;
}
