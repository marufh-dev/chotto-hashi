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

function summarize(gift: Gift, events: GiftEvent[], direction: "sent" | "received" = "sent") {
  const first = (type: string) => events.find(e => e.type === type)?.createdAt ?? null;
  const last = (type: string) => [...events].reverse().find(e => e.type === type);
  const expired = gift.expiresAt < Date.now();
  const stage = first("claimed") ? "claimed"
    : first("replied") || first("condition") ? "replied"
    : first("completed") ? "completed"
    : first("opened") ? "opened" : "sent";
  const derivedOpens = events.filter(e => e.type === "opened").length;
  // Recipient privacy: received view never exposes sender-side tracking
  // (open counts, No attempts, stage timestamps, condition, raw events).
  if (direction === "received") {
    return {
      slug: gift.publicSlug, templateSlug: gift.templateSlug,
      recipientName: gift.recipientName, senderName: gift.senderName,
      status: expired && gift.status === "active" ? "expired" : gift.status,
      stage: "claimed", createdAt: gift.createdAt, expiresAt: gift.expiresAt,
      openCount: 0, noAttempts: 0, openedAt: null, completedAt: null,
      repliedAt: null, claimedAt: first("claimed"), lastReaction: null,
      condition: null, events: [],
    };
  }
  return {
    slug: gift.publicSlug,
    templateSlug: gift.templateSlug,
    recipientName: gift.recipientName,
    senderName: gift.senderName,
    status: expired && gift.status === "active" ? "expired" : gift.status,
    stage,
    createdAt: gift.createdAt,
    expiresAt: gift.expiresAt,
    openCount: Math.max(gift.openCount ?? 0, derivedOpens),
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
  const [sent, received, storedNotifications] = await Promise.all([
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
  // Derive notification entries from sent-gift events so the tab is never
  // empty when activity happened (guest-created then claimed, older gifts,
  // or events before notifications existed). Stored rows win; dedupe.
  const seen = new Set(storedNotifications.map(n => `${n.giftSlug}:${n.kind}`));
  const derived: typeof storedNotifications = [];
  for (const gift of sent) {
    for (const type of ["opened", "completed", "replied", "condition", "reacted", "claimed"]) {
      const firstEv = (bySlug.get(gift.publicSlug) ?? []).find(e => e.type === type);
      if (!firstEv || seen.has(`${gift.publicSlug}:${type}`)) continue;
      const who = gift.recipientName;
      const text = type === "opened" ? `${who} তোমার উপহারটা খুলেছে`
        : type === "completed" ? `${who} পুরো উপহারটা দেখে শেষ করেছে`
        : type === "replied" ? `${who} উত্তর দিয়েছে${firstEv.payload.text ? `: “${firstEv.payload.text.slice(0, 120)}”` : ""}`
        : type === "condition" ? `${who} শর্ত দিয়েছে${firstEv.payload.condition ? `: “${firstEv.payload.condition.slice(0, 120)}”` : ""}`
        : type === "reacted" ? `${who} রিঅ্যাকশন দিয়েছে`
        : `${who} উপহারটা নিজের অ্যাকাউন্টে নিয়েছে`;
      derived.push({ id: `derived-${gift.publicSlug}-${type}`, userId: user.id,
        kind: type, text, giftSlug: gift.publicSlug, read: true, createdAt: firstEv.createdAt });
    }
  }
  const notifications = [...storedNotifications, ...derived]
    .sort((a, b) => b.createdAt - a.createdAt).slice(0, 50);
  return json({
    user: publicUser(user),
    sent: sent.map(gift => summarize(gift, bySlug.get(gift.publicSlug) ?? [], "sent")),
    received: received.map(gift => summarize(gift, bySlug.get(gift.publicSlug) ?? [], "received")),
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
