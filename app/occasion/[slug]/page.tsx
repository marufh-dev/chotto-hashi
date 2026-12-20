import { OCCASIONS } from "@chotto/core";
import Catalog from "@/components/Catalog";
import { notFound } from "next/navigation";
export function generateStaticParams() { return OCCASIONS.filter(o => o.id !== "all").map(o => ({ slug: o.id })); }
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const occ = OCCASIONS.find(o => o.id === slug);
  if (!occ) notFound();
  return <div className="wrap" style={{ paddingTop: 34 }}>
    <span className="sticker">ফ্রি অনলাইন উপহার</span>
    <h1 style={{ fontSize: "clamp(2.6rem,7vw,4.6rem)", marginTop: 14 }}>{occ.bn} উপহার</h1>
    <p style={{ fontSize: "1.18rem", maxWidth: 640 }}>প্রিয়জনের নামে অ্যানিমেটেড {occ.bn} সারপ্রাইজ বানাও, লিংক পাঠাও, উত্তর পাও। সব ফ্রি।</p>
    <Catalog locale="bn" initialOccasion={slug} />
  </div>;
}
