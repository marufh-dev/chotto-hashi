import StaticPage from "@/components/StaticPage";
export const metadata = { title: "জিজ্ঞাসা" };
const QA: [string, string][] = [
  ["সত্যিই সব ফ্রি?", "হ্যাঁ। সব টেমপ্লেট, ছবি, মিউজিক আর ভয়েস নোট ফ্রি। পেমেন্ট গেটওয়েই নেই।"],
  ["অ্যাকাউন্ট লাগবে?", "না। উপহার বানালে প্রাইভেট লিংক আর গোপন ম্যানেজ লিংক পাবে। ম্যানেজ লিংকটা যত্নে রাখো।"],
  ["লিংক হারিয়ে ফেললে?", "একই ডিভাইসে আমার উপহার পেজে পাবে। ম্যানেজ লিংক থাকলে সেখান থেকেও সব দেখা যাবে।"],
  ["লিংক কতদিন থাকে?", "বানানোর সময় বেছে নিতে পারবে, সর্বোচ্চ এক বছর। ম্যানেজ পেজ থেকে মেয়াদ বাড়ানো যায়।"],
  ["কে খুলতে পারবে?", "লিংক যার কাছে যাবে সে-ই। তাই পাবলিক পোস্ট কোরো না।"],
  ["খারাপ কিছু পেলে?", "প্রতিটা উপহারে রিপোর্ট বাটন আছে। রিপোর্ট পেলে আমরা দেখে ব্যবস্থা নেব।"],
];
export default function Page() {
  return <StaticPage title="সাধারণ জিজ্ঞাসা">{QA.map(([q, a]) => (
    <details key={q} className="card" style={{ padding: "16px 20px", marginTop: 14 }}>
      <summary style={{ fontFamily: "var(--font-display)", fontWeight: 700, fontSize: "1.2rem", cursor: "pointer" }}>{q}</summary><p>{a}</p>
    </details>))}</StaticPage>;
}
