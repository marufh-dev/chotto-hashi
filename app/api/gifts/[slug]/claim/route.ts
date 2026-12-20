import { addEvent, createNotification, getGift, track, updateGift } from "@/lib/store";
import { err, guard, json } from "@/lib/api";
import { currentUser } from "@/lib/auth";

// Recipient claims the gift into their account: it lands in their dashboard
// "received" list and unlocks the sender/recipient message thread.
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const blocked = guard(req, "claim", 30); if (blocked) return blocked;
  const user = await currentUser(req);
  if (!user) return err("unauthorized", 401);
  if (user.banned) return err("banned", 403);
  const { slug } = await params;
  const gift = await getGift(slug);
  if (!gift || gift.status !== "active" || gift.expiresAt < Date.now()) return err("not_found", 404);
  if (gift.recipientUserId === user.id) return json({ ok: true, claimedByMe: true });
  if (gift.recipientUserId) return err("already_claimed", 409);
  await updateGift(slug, { recipientUserId: user.id });
  await addEvent(gift, "claimed", { by: "account" });
  track("event_claimed");
  if (gift.senderUserId && gift.senderUserId !== user.id) {
    await createNotification(gift.senderUserId, "claimed",
      `${gift.recipientName} উপহারটা নিজের অ্যাকাউন্টে নিয়েছে`, slug);
  }
  return json({ ok: true, claimedByMe: true });
}
