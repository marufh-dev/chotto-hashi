import { getGift } from "@/lib/store";
import Recipient from "@/components/Recipient";
import LockedGift from "@/components/LockedGift";
export const metadata = { title: "A surprise for you", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";
export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const gift = await getGift(slug);
  const now = Date.now();
  if (!gift || gift.status !== "active" || gift.expiresAt < now) {
    return <div className="wrap" style={{ paddingTop: 50, textAlign: "center" }}>
      <div style={{ fontSize: 76 }} aria-hidden><svg width="76" height="76" viewBox="0 0 24 24" fill="none" stroke="#e23a1e" strokeWidth="1.6"><rect x="3" y="8" width="18" height="4"/><path d="M5 12v9h14v-9M12 8v13M12 8s-4 0-4-2.5S12 3 12 8zm0 0s4 0 4-2.5S12 3 12 8z"/></svg></div>
      <h1 style={{ fontSize: "2.6rem" }}>This link is gone</h1>
      <p>It expired, or the sender turned it off.</p>
      <a className="btn" href="/en/gifts">Make one free</a>
    </div>;
  }
  if (gift.unlockAt && Date.parse(gift.unlockAt) > now) {
    return <div className="wrap" style={{ paddingTop: 50 }}>
      <LockedGift recipientName={gift.recipientName} unlockAt={gift.unlockAt} unlockTz={gift.config?.unlockTz} locale="en" />
    </div>;
  }
  const { creatorEmail, creatorMobile, ...safe } = gift;
  void creatorEmail; void creatorMobile;
  return <div className="wrap" style={{ paddingTop: 34 }}><Recipient gift={safe} localeOverride="en" /></div>;
}
