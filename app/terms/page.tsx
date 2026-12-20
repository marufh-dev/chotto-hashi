import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
import { getSettings, paragraphs } from "@/lib/settings";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "শর্তাবলি · ছোট্ট হাসি", description: "ছোট্ট হাসির শর্তাবলি: ফ্রি ব্যক্তিগত উপহার বানানোর নিয়ম, হয়রানি বা প্রতারণামূলক কনটেন্টের নিষেধ, লিংকের মেয়াদ, রিপোর্ট পেলে ব্যবস্থা, আর বাংলাদেশের আইন।", path: "/terms" });
export default async function Page() {
  const s = await getSettings();
  return <StaticPage title={s.pages.termsTitle}>
    {paragraphs(s.pages.termsBody).map(p => <p key={p}>{p}</p>)}
  </StaticPage>;
}
