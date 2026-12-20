import { TEMPLATES } from "@chotto/core";
import Catalog from "@/components/Catalog";
import JsonLd from "@/components/JsonLd";
import { breadcrumbLd, itemListLd, pageMetadata } from "@/lib/seo";
export const metadata = pageMetadata({
  title: "সব ফ্রি উপহার টেমপ্লেট · ছোট্ট হাসি",
  description: "মান ভাঙানো, জন্মদিন, ঈদ সালামি, ফাল্গুনসহ ১৬টা ফ্রি অ্যানিমেটেড উপহার টেমপ্লেট। নাম, বার্তা, ছবি, মিউজিক আর ভয়েস নোট দিয়ে লিংক বানিয়ে প্রিয়জনকে পাঠাও।",
  path: "/gifts", locale: "bn", altPath: "/en/gifts",
});
export default function Page() {
  return <div className="wrap" style={{ paddingTop: 34 }}>
    <JsonLd data={[
      itemListLd("সব উপহার", TEMPLATES.map(t => ({ name: t.bn.name, path: "/gifts/" + t.slug }))),
      breadcrumbLd([{ name: "হোম", path: "/" }, { name: "সব উপহার", path: "/gifts" }]),
    ]} />
    <span className="sticker">16 টা টেমপ্লেট, সব ফ্রি</span>
    <h1 style={{ fontSize: "clamp(2.6rem,7vw,4.6rem)", marginTop: 14 }}>সব উপহার</h1>
    <Catalog locale="bn" cardHeading="h2" />
  </div>;
}
