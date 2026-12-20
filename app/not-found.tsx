import Link from "next/link";
export default function NotFound() {
  return <div className="wrap" style={{ paddingTop: 54, textAlign: "center" }}>
    <div style={{ fontSize: 80 }} aria-hidden>🎁</div>
    <h1 style={{ fontSize: "3rem" }}>এই পাতাটা নেই</h1>
    <p>হয়তো লিংকটা ভুল, অথবা উপহারটা মুছে গেছে।</p>
    <Link className="btn" href="/gifts">সব উপহার দেখো</Link>
  </div>;
}
