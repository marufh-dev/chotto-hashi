import { getGift, updateGift } from "@/lib/store";
import { err, json } from "@/lib/api";
import { currentUser } from "@/lib/auth";

// Public gift view. Never leaks creator email/mobile or account ids: only
// claimedByMe (session user is the claiming recipient) and hasSenderAccount
// (a presence flag) are exposed.
export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const gift = await getGift(slug);
  if (!gift) return err("not_found", 404);
  const user = await currentUser(req);
  const claimedByMe = Boolean(user && gift.recipientUserId && gift.recipientUserId === user.id);
  const hasSenderAccount = Boolean(gift.senderUserId);
  const now = Date.now();
  const locked = gift.unlockAt && Date.parse(gift.unlockAt) > now;
  const expired = gift.expiresAt < now;
  const { creatorEmail, creatorMobile, senderUserId, recipientUserId, ...safe } = gift;
  void creatorEmail; void creatorMobile; void senderUserId; void recipientUserId;
  if (gift.status !== "active" || expired)
    return json({ status: expired ? "expired" : gift.status, templateSlug: gift.templateSlug, claimedByMe, hasSenderAccount });
  if (locked)
    return json({ status: "locked", unlockAt: gift.unlockAt, recipientName: gift.recipientName, templateSlug: gift.templateSlug, theme: gift.theme, claimedByMe, hasSenderAccount });
  await updateGift(slug, { openCount: gift.openCount + 1 });
  return json({
    status: "active", claimedByMe, hasSenderAccount,
    gift: { ...safe, openCount: gift.openCount + 1, claimedByMe, hasSenderAccount },
  });
}
