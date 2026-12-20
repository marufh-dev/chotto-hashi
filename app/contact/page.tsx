import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
import { getSettings, paragraphs } from "@/lib/settings";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata({ title: "যোগাযোগ · ছোট্ট হাসি", description: "ছোট্ট হাসির সঙ্গে যোগাযোগ: সাহায্য, মতামত বা সমস্যা হলে ইমেইল করো। খারাপ কনটেন্ট দেখলে উপহারের রিপোর্ট বাটন ব্যবহার করলেই দ্রুত ব্যবস্থা নেওয়া যাবে।", path: "/contact" });
export default async function Page() {
  const s = await getSettings();
  return <StaticPage title={s.pages.contactTitle}>
    {s.contactEmail && <p>সাহায্য, মতামত বা সমস্যা হলে ইমেইল করো: <a href={`mailto:${s.contactEmail}`}>{s.contactEmail}</a></p>}
    {s.contactPhone && <p>ফোন: <a href={`tel:${s.contactPhone}`}>{s.contactPhone}</a></p>}
    {s.contactAddress && <p>ঠিকানা: {s.contactAddress}</p>}
    {paragraphs(s.pages.contactBody).map(p => <p key={p}>{p}</p>)}
  </StaticPage>;
}
