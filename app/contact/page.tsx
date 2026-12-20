import StaticPage from "@/components/StaticPage";
import { pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata({ title: "যোগাযোগ · ছোট্ট হাসি", description: "ছোট্ট হাসির সঙ্গে যোগাযোগ: সাহায্য, মতামত বা সমস্যা হলে ইমেইল করো। খারাপ কনটেন্ট দেখলে উপহারের রিপোর্ট বাটন ব্যবহার করলেই দ্রুত ব্যবস্থা নেওয়া যাবে।", path: "/contact" });
export default function Page() {
  return <StaticPage title="যোগাযোগ">
    <p>সাহায্য, মতামত বা সমস্যা হলে ইমেইল করো: <a href="mailto:hello@chottohashi.example">hello@chottohashi.example</a></p>
    <p>খারাপ কনটেন্ট দেখলে উপহারের পেজের রিপোর্ট বাটন ব্যবহার করো, সবচেয়ে দ্রুত ব্যবস্থা নেওয়া যাবে।</p>
  </StaticPage>;
}
