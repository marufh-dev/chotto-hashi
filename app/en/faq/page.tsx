import StaticPage from "@/components/StaticPage";
import JsonLd from "@/components/JsonLd";
import { faqLd, pageMetadata } from "@/lib/seo";
import { EN_PAGES } from "@/lib/en-pages";
export const metadata = pageMetadata({ title: "FAQ · Chotto Hashi", description: "Common questions about Chotto Hashi: is it really free, do you need an account, how long links live, and how to report harmful content.", path: "/en/faq", locale: "en", altPath: "/faq" });
export default function Page() {
  const qa = EN_PAGES.faqItems.map(i => [i.q, i.a] as [string, string]);
  return <><JsonLd data={faqLd(qa)} /><StaticPage title={EN_PAGES.faqTitle}>{EN_PAGES.faqItems.map(({ q, a }) => (
    <details key={q} className="card" style={{ padding: "16px 20px", marginTop: 14 }}>
      <summary style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.2rem", cursor: "pointer" }}>{q}</summary><p>{a}</p>
    </details>))}</StaticPage></>;
}
