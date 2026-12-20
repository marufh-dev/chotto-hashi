import StaticPage from "@/components/StaticPage";
export const metadata = { title: "যোগাযোগ" };
export default function Page() {
  return <StaticPage title="যোগাযোগ">
    <p>সাহায্য, মতামত বা সমস্যা হলে ইমেইল করো: <a href="mailto:hello@chottohashi.example">hello@chottohashi.example</a></p>
    <p>খারাপ কনটেন্ট দেখলে উপহারের পেজের রিপোর্ট বাটন ব্যবহার করো, সবচেয়ে দ্রুত ব্যবস্থা নেওয়া যাবে।</p>
  </StaticPage>;
}
