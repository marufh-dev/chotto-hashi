import { addEvent, createNotification, getGift, listEvents, track, updateGift } from "@/lib/store";
import { err, guard, json, sendEmail } from "@/lib/api";
import { currentUser } from "@/lib/auth";

const TYPES = ["opened", "completed", "replied", "reacted", "coupon_redeemed", "claimed", "condition", "contract_accepted", "choice", "no_attempt"];
const NOTIFY = ["opened", "completed", "replied", "reacted", "condition", "claimed"];

function notificationText(type: string, recipientName: string, payload: Record<string, string>): string {
  switch (type) {
    case "opened": return `${recipientName} তোমার উপহারটা খুলেছে`;
    case "completed": return `${recipientName} পুরো উপহারটা দেখে শেষ করেছে`;
    case "replied": return payload.text
      ? `${recipientName} উত্তর দিয়েছে: “${payload.text.slice(0, 120)}”`
      : `${recipientName} তোমার উপহারে উত্তর দিয়েছে`;
    case "reacted": return `${recipientName} রিঅ্যাকশন দিয়েছে${payload.reaction ? ` (${payload.reaction})` : ""}`;
    case "condition": return payload.condition
      ? `${recipientName} শর্ত দিয়েছে: “${payload.condition.slice(0, 120)}”`
      : `${recipientName} একটা শর্ত দিয়েছে`;
    case "claimed": return `${recipientName} উপহারটা নিজের অ্যাকাউন্টে নিয়েছে`;
    default: return `${recipientName} তোমার উপহারে সাড়া দিয়েছে`;
  }
}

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
  for (const k of ["text", "reaction", "condition", "coupon", "choice"]) {
    if (typeof payloadRaw[k] === "string") payload[k] = (payloadRaw[k] as string).trim().slice(0, 600);
  }
  // opened/completed notify only the first time, so re-opens don't spam the
  // sender; replies/reactions/conditions notify every time.
  let firstOfType = true;
  if (type === "opened" || type === "completed") {
    const prior = await listEvents(slug);
    firstOfType = !prior.some(e => e.type === type);
  }
  if (type === "no_attempt") await updateGift(slug, { noAttempts: gift.noAttempts + 1 });
  if (type === "opened") await updateGift(slug, { openCount: (gift.openCount ?? 0) + 1 });
  const ev = await addEvent(gift, type, payload);
  track(`event_${type}`);
  if (gift.senderUserId && NOTIFY.includes(type) && firstOfType) {
    const actor = await currentUser(req);
    if (!actor || actor.id !== gift.senderUserId) {
      await createNotification(gift.senderUserId, type,
        notificationText(type, gift.recipientName, payload), slug);
    }
  }
  if (gift.creatorEmail && ["replied", "condition", "coupon_redeemed", "claimed"].includes(type)) {
    void sendEmail(gift.creatorEmail, "তোমার উপহারে সাড়া এসেছে", `${gift.recipientName} responded to your gift (${type}). Open your manage link to see it.`);
  }
  return json({ ok: true, id: ev.id }, 201);
}
