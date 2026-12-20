import { deleteGift, giftByManageToken, listEvents, updateGift } from "@/lib/store";
import { err, guard, json } from "@/lib/api";
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const gift = await giftByManageToken(token);
  if (!gift) return err("not_found", 404);
  const events = await listEvents(gift.publicSlug);
  const { creatorEmail, creatorMobile, photoDataUrl, voiceDataUrl, ...safe } = gift;
  void creatorEmail; void creatorMobile; void photoDataUrl; void voiceDataUrl;
  const derivedOpens = events.filter(e => e.type === "opened").length;
  return json({ gift: { ...safe, openCount: Math.max(safe.openCount ?? 0, derivedOpens) }, events });
}
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const blocked = guard(req, "manage", 30); if (blocked) return blocked;
  const { token } = await params;
  const gift = await giftByManageToken(token);
  if (!gift) return err("not_found", 404);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const action = body.action;
  if (action === "revoke") await updateGift(gift.publicSlug, { status: "revoked" });
  else if (action === "restore") await updateGift(gift.publicSlug, { status: "active" });
  else if (action === "delete") await deleteGift(gift.publicSlug);
  else if (action === "extend") await updateGift(gift.publicSlug, { expiresAt: Date.now() + 365 * 86400_000, status: "active" });
  else return err("bad_action");
  return json({ ok: true });
}
