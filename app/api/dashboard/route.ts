import type { Gift, GiftEvent } from "@chotto/core";
import { err, guard, json } from "@/lib/api";
import { currentUser, publicUser } from "@/lib/auth";
import {
  listEventsForSlugs, listGiftsByUser, listNotifications, markNotificationsRead,
} from "@/lib/store";

// Logged-in dashboard: gifts I sent, gifts claimed by me, notifications.
// Status fields are derived from the gift_events stream; `status` is the
// gift lifecycle (active/revoked/reported/expired), `stage` is how far the
// recipient got (sent/opened/completed/replied/claimed).

function summarize(gift: Gift, events: GiftEvent[]) {
  const first = (type: string) => events.find(e => e.type === type)?.createdAt ?? null;
  const last = (type: string) => [...events].reverse().find(e => e.type === type);
  const expired = gift.expiresAt < Date.now();
  const stage = first("claimed") ? "claimed"
    : first("replied") || first("condition") ? "replied"
    : first("completed") ? "completed"
    : first("opened") ? "opened" : "sent";
  return {
    slug: gift.publicSlug,
    templateSlug: gift.templateSlug,
    recipientName: gift.recipientName,
    senderName: gift.senderName,
    status: expired && gift.status === "active" ? "expired" : gift.status,
    stage,
    createdAt: gift.createdAt,
    expiresAt: gift.expiresAt,
    openCount: gift.openCount,
    noAttempts: gift.noAttempts,
    openedAt: first("opened"),
    completedAt: first("completed"),
    repliedAt: first("replied") ?? first("condition"),
    claimedAt: first("claimed"),
    lastReaction: last("reacted")?.payload.reaction ?? null,
    condition: last("condition")?.payload.condition ?? gift.config.condition ?? null,
    events: events.map(e => ({ id: e.id, type: e.type, payload: e.payload, createdAt: e.createdAt })),
  };
}

export async function GET(req: Request) {
  const user = await currentUser(req);
  if (!user) return err("unauthorized", 401);
  const [sent, received, notifications] = await Promise.all([
    listGiftsByUser(user.id, "sender"),
    listGiftsByUser(user.id, "recipient"),
    listNotifications(user.id, 50),
  ]);
  const slugs = [...new Set([...sent, ...received].map(gift => gift.publicSlug))];
  const events = await listEventsForSlugs(slugs);
  const bySlug = new Map<string, GiftEvent[]>();
  for (const e of events) {
    const arr = bySlug.get(e.giftId) ?? [];
    arr.push(e);
    bySlug.set(e.giftId, arr);
  }
  return json({
    user: publicUser(user),
    sent: sent.map(gift => summarize(gift, bySlug.get(gift.publicSlug) ?? [])),
    received: received.map(gift => summarize(gift, bySlug.get(gift.publicSlug) ?? [])),
    notifications: notifications.map(n => ({
      id: n.id, kind: n.kind, text: n.text, giftSlug: n.giftSlug, read: n.read, createdAt: n.createdAt,
    })),
  });
}

export async function POST(req: Request) {
  const blocked = guard(req, "dashboard", 30); if (blocked) return blocked;
  const user = await currentUser(req);
  if (!user) return err("unauthorized", 401);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  if (body.action === "mark-read") {
    const ids = Array.isArray(body.ids)
      ? body.ids.filter((v): v is string => typeof v === "string").slice(0, 100)
      : undefined;
    await markNotificationsRead(user.id, ids?.length ? ids : undefined);
    return json({ ok: true });
  }
  return err("bad_action");
}
