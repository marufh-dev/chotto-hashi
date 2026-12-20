import { getGift, updateGift } from "@/lib/store";
import { err, json } from "@/lib/api";
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const gift = await getGift(slug);
  if (!gift) return err("not_found", 404);
  const now = Date.now();
  const locked = gift.unlockAt && Date.parse(gift.unlockAt) > now;
  const expired = gift.expiresAt < now;
  const { creatorEmail, creatorMobile, ...safe } = gift;
  void creatorEmail; void creatorMobile;
  if (gift.status !== "active" || expired) return json({ status: expired ? "expired" : gift.status, templateSlug: gift.templateSlug });
  if (locked) return json({ status: "locked", unlockAt: gift.unlockAt, recipientName: gift.recipientName, templateSlug: gift.templateSlug, theme: gift.theme });
  await updateGift(slug, { openCount: gift.openCount + 1 });
  return json({ status: "active", gift: { ...safe, openCount: gift.openCount + 1 } });
}
