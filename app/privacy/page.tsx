import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
import { getSettings, paragraphs } from "@/lib/settings";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "গোপনীয়তা নীতি · ছোট্ট হাসি", description: "ছোট্ট হাসির গোপনীয়তা নীতি: উপহার চালাতে যেটুকু তথ্য লাগে শুধু সেটুকুই রাখা হয়, লিংক প্রাইভেট থাকে, তথ্য বিক্রি হয় না, আর ম্যানেজ পেজ থেকে মুছে ফেলা যায়।", path: "/privacy" });
export default async function Page() {
  const s = await getSettings();
  return <StaticPage title={s.pages.privacyTitle}>
    {paragraphs(s.pages.privacyBody).map(p => <p key={p}>{p}</p>)}
  </StaticPage>;
}
