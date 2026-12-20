import Catalog from "@/components/Catalog";
export const metadata = { title: "সব উপহার" };
export default function Page() {
  return <div className="wrap" style={{ paddingTop: 34 }}>
    <span className="sticker">16 টা টেমপ্লেট, সব ফ্রি</span>
    <h1 style={{ fontSize: "clamp(2.6rem,7vw,4.6rem)", marginTop: 14 }}>সব উপহার</h1>
    <Catalog locale="bn" />
  </div>;
}
