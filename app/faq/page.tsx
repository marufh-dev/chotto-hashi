import StaticPage from "@/components/StaticPage";
import JsonLd from "@/components/JsonLd";
import { faqLd, pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "জিজ্ঞাসা · ছোট্ট হাসি", description: "ছোট্ট হাসি নিয়ে সাধারণ জিজ্ঞাসা: সত্যিই সব ফ্রি কিনা, অ্যাকাউন্ট লাগবে কিনা, লিংক কতদিন থাকবে, হারিয়ে গেলে কী হবে, আর খারাপ কনটেন্ট রিপোর্ট করার উপায়।", path: "/faq" });
export default async function Page() {
  const s = await getSettings();
  const qa = s.pages.faqItems.map(i => [i.q, i.a] as [string, string]);
  return <><JsonLd data={faqLd(qa)} /><StaticPage title={s.pages.faqTitle}>{s.pages.faqItems.map(({ q, a }) => (
    <details key={q} className="card" style={{ padding: "16px 20px", marginTop: 14 }}>
      <summary style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.2rem", cursor: "pointer" }}>{q}</summary><p>{a}</p>
    </details>))}</StaticPage></>;
}
