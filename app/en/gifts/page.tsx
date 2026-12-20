import Catalog from "@/components/Catalog";
export const metadata = { title: "All gifts" };
export default function Page() {
  return <div className="wrap" style={{ paddingTop: 34 }}>
    <span className="sticker">16 templates, all free</span>
    <h1 style={{ fontSize: "clamp(2.6rem,7vw,4.6rem)", marginTop: 14 }}>All gifts</h1>
    <Catalog locale="en" />
  </div>;
}
