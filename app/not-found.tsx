import Link from "next/link";
export const metadata = { title: "পাতাটা নেই", robots: { index: false, follow: false } };
export default function NotFound() {
  return (
    <div className="wrap notfound">
      <p className="kicker" style={{ justifyContent: "center" }}>লিংকটা খুঁজে পাওয়া যাচ্ছে না</p>
      <div className="code" aria-hidden>৪০৪</div>
      <h1>এই পাতাটা নেই</h1>
      <p style={{ fontSize: "1.14rem" }}>হয়তো লিংকটা ভুল, অথবা উপহারটা মুছে গেছে।</p>
      <div style={{ display: "flex", gap: 22, justifyContent: "center", alignItems: "center", flexWrap: "wrap", marginTop: 26 }}>
        <Link className="btn" href="/gifts">সব উপহার দেখো</Link>
        <Link className="link-under" href="/">হোমে ফিরো</Link>
      </div>
    </div>
  );
}
