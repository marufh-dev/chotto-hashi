import type { Gift } from "@chotto/core";
import {
  createMessage, createNotification, getGift, giftByManageToken, listEvents, listMessages,
  type Message,
} from "@/lib/store";
import { err, guard, json } from "@/lib/api";
import { currentUser } from "@/lib/auth";

// Sender/recipient thread on a gift. Authorized when the session user is the
// gift's sender_user or recipient_user, or when the sender presents the
// manage token in the x-manage-token header (role = sender).

interface Party { role: "sender" | "recipient"; userId: string | null; viaToken: boolean; }

async function resolveParty(req: Request, gift: Gift): Promise<Party | "unauthorized" | "forbidden"> {
  const manageToken = req.headers.get("x-manage-token") ?? "";
  if (manageToken) {
    const byToken = await giftByManageToken(manageToken);
    if (byToken && byToken.publicSlug === gift.publicSlug)
      return { role: "sender", userId: gift.senderUserId ?? null, viaToken: true };
    return "forbidden";
  }
  const user = await currentUser(req);
  if (!user) return "unauthorized";
  if (gift.senderUserId && gift.senderUserId === user.id)
    return { role: "sender", userId: user.id, viaToken: false };
  if (gift.recipientUserId && gift.recipientUserId === user.id)
    return { role: "recipient", userId: user.id, viaToken: false };
  return "forbidden";
}

// The recipient's first reply / chosen condition lives in gift_events, not
// the messages table — surface it as the opening thread message (deduped).
async function withOriginalReply(slug: string, messages: Message[]): Promise<Message[]> {
  const events = await listEvents(slug);
  const opening: Message[] = [];
  for (const e of events) {
    const body = e.type === "replied" ? e.payload.text
      : e.type === "condition" ? e.payload.condition : "";
    if (!body) continue;
    if (messages.some(m => m.role === "recipient" && m.body === body)) continue;
    opening.push({ id: `event-${e.id}`, giftSlug: slug, role: "recipient",
      body, authorUserId: null, createdAt: e.createdAt });
  }
  return [...opening, ...messages].sort((a, b) => a.createdAt - b.createdAt);
}

function shape(messages: Message[], party: Party) {
  return messages.map(m => ({
    id: m.id, role: m.role, body: m.body, createdAt: m.createdAt,
    mine: party.userId && m.authorUserId
      ? m.authorUserId === party.userId
      : m.role === party.role,
  }));
}

export async function GET(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const gift = await getGift(slug);
  if (!gift) return err("not_found", 404);
  const party = await resolveParty(req, gift);
  if (party === "unauthorized") return err("unauthorized", 401);
  if (party === "forbidden") return err("forbidden", 403);
  return json({ messages: shape(await withOriginalReply(slug, await listMessages(slug)), party) });
}

export async function POST(req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const blocked = guard(req, "messages", 30); if (blocked) return blocked;
  const { slug } = await params;
  const gift = await getGift(slug);
  if (!gift) return err("not_found", 404);
  const party = await resolveParty(req, gift);
  if (party === "unauthorized") return err("unauthorized", 401);
  if (party === "forbidden") return err("forbidden", 403);
  let body: Record<string, unknown>;
  try { body = await req.json(); } catch { return err("invalid_json"); }
  const raw = typeof body.body === "string" ? body.body
    : typeof body.text === "string" ? body.text : "";
  const text = raw.trim().slice(0, 1000);
  if (!text) return err("missing_fields");
  const msg = await createMessage(slug, party.role, text, party.viaToken ? null : party.userId);
  const otherId = party.role === "sender" ? gift.recipientUserId : gift.senderUserId;
  if (otherId && otherId !== party.userId) {
    const from = party.role === "sender" ? gift.senderName : gift.recipientName;
    await createNotification(otherId, "message", `${from} তোমাকে মেসেজ পাঠিয়েছে`, slug);
  }
  const messages = shape(await withOriginalReply(slug, await listMessages(slug)), party);
  return json({
    ok: true,
    message: { id: msg.id, role: msg.role, body: msg.body, createdAt: msg.createdAt, mine: true },
    messages,
  }, 201);
}
