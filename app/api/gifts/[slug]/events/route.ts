import { addEvent, getGift, track, updateGift } from "@/lib/store";
import { err, guard, json } from "@/lib/api";
import { sendEmail } from "@/lib/api";
const TYPES = ["opened","replied","reacted","coupon_redeemed","claimed","condition","contract_accepted","choice","no_attempt"];
export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const blocked = guard(req, "event", 60); if (blocked) return blocked;
  const { slug } = await params;
  const gift = await getGift(slug);
  if (!gift || gift.status !== "active" || gift.expiresAt < Date.now()) return err("not_found", 404);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const type = typeof body.type === "string" ? body.type : "";
  if (!TYPES.includes(type)) return err("bad_type");
  const payloadRaw = (body.payload && typeof body.payload === "object") ? body.payload as Record<string, unknown> : {};
  const payload: Record<string, string> = {};
  for (const k of ["text","reaction","condition","coupon","choice"]) {
    if (typeof payloadRaw[k] === "string") payload[k] = (payloadRaw[k] as string).trim().slice(0, 600);
  }
  if (type === "no_attempt") await updateGift(slug, { noAttempts: gift.noAttempts + 1 });
  const ev = await addEvent(gift, type, payload);
  track(`event_${type}`);
  if (gift.creatorEmail && ["replied","condition","coupon_redeemed","claimed"].includes(type)) {
    void sendEmail(gift.creatorEmail, "তোমার উপহারে সাড়া এসেছে", `${gift.recipientName} responded to your gift (${type}). Open your manage link to see it.`);
  }
  return json({ ok: true, id: ev.id }, 201);
}
