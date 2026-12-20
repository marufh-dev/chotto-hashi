import { getGift } from "@/lib/store";
import Recipient from "@/components/Recipient";
export const metadata = { title: "তোমার জন্য সারপ্রাইজ", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const gift = await getGift(slug);
  const now = Date.now();
  if (!gift || gift.status !== "active" || gift.expiresAt < now) {
    return <div className="wrap" style={{ paddingTop: 50, textAlign: "center" }}>
      <div style={{ fontSize: 76 }} aria-hidden><svg width="76" height="76" viewBox="0 0 24 24" fill="none" stroke="#e23a1e" strokeWidth="1.6"><rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8s-4 0-4-2.5S12 3 12 8zm0 0s4 0 4-2.5S12 3 12 8z"/></svg></div>
      <h1 style={{ fontSize: "2.6rem" }}>এই লিংকটা আর নেই</h1>
      <p>মেয়াদ শেষ, অথবা পাঠানো মানুষটা বন্ধ করে দিয়েছে।</p>
      <a className="btn" href="/gifts">নিজে একটা ফ্রি বানাও</a>
    </div>;
  }
  if (gift.unlockAt && Date.parse(gift.unlockAt) > now) {
    return <div className="wrap" style={{ paddingTop: 50 }}>
      <div className={`stage theme-${gift.theme}`}>
        <div><div style={{ fontSize: 76 }} aria-hidden><svg width="76" height="76" viewBox="0 0 24 24" fill="none" stroke="#1d3fae" strokeWidth="1.6"><rect x="4" y="11" width="16" height="10"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/><circle cx="12" cy="16" r="1.6" fill="#1d3fae"/></svg></div>
        <h1 className="big-name">{gift.recipientName}</h1>
        <p>সারপ্রাইজটা খুলবে {new Date(gift.unlockAt).toLocaleString("bn-BD")}</p></div>
      </div>
    </div>;
  }
  const { creatorEmail, creatorMobile, ...safe } = gift;
  void creatorEmail; void creatorMobile;
  return <div className="wrap" style={{ paddingTop: 34 }}><Recipient gift={safe} /></div>;
}
