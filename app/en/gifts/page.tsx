import { TEMPLATES } from "@chotto/core";
import Catalog from "@/components/Catalog";
import { getSettings } from "@/lib/settings";
import { tplDisplay } from "@/lib/display";
export const dynamic = "force-dynamic";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, itemListLd, pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata({
  title: "All Free Gift Templates · Chotto Hashi",
  description: "Sixteen free animated gift templates: Forgive Me, birthday, Eid salami, Falgun and more. Add name, message, photo and voice note, then send the link.",
  path: "/en/gifts", locale: "en", altPath: "/gifts",
});
export default async function Page() {
  const settings = await getSettings();
  const c = settings.catalog.en;
  return <div className="wrap" style={{ paddingTop: 34 }}>
    <JsonLd data={[
      itemListLd("All gifts", TEMPLATES.map(t => ({ name: tplDisplay(settings, t, "en").name, path: "/en/gifts/" + t.slug }))),
      breadcrumbLd([{ name: "Home", path: "/en" }, { name: "All gifts", path: "/en/gifts" }]),
    ]} />
    <span className="sticker">{c.sticker}</span>
    <h1 style={{ fontSize: "clamp(2.6rem,7vw,4.6rem)", marginTop: 14 }}>{c.heading}</h1>
    {c.subtext && <p style={{ fontSize: "1.18rem", maxWidth: 640 }}>{c.subtext}</p>}
    <Catalog locale="en" cardHeading="h2" settings={settings} />
  </div>;
}
